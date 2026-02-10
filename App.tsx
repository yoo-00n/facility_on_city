
import React, { useState, useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import { SafetyFacility, LocationState } from './types';
import { fetchSafetyFacilities, calculateDistance } from './services/safetyApi';
import { FacilityCard } from './components/FacilityCard';
import { DetailPanel } from './components/DetailPanel';
import { DEFAULT_CENTER, GRADE_CONFIG } from './constants';

const App: React.FC = () => {
  const [facilities, setFacilities] = useState<SafetyFacility[]>([]);
  const [filteredFacilities, setFilteredFacilities] = useState<SafetyFacility[]>([]);
  const [selectedFacility, setSelectedFacility] = useState<SafetyFacility | null>(null);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [location, setLocation] = useState<LocationState>({ 
    ...DEFAULT_CENTER, 
    address: '위치 확인 중...', 
    isCustom: false 
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<string>('All');
  const [addressInput, setAddressInput] = useState('');

  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapRef.current) {
      const map = L.map('map-container', {
        zoomControl: false,
        attributionControl: true
      }).setView([location.lat, location.lng], 14);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap'
      }).addTo(map);

      L.control.zoom({ position: 'bottomright' }).addTo(map);
      
      mapRef.current = map;
      markersRef.current = L.layerGroup().addTo(map);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Sync markers with filtered facilities
  useEffect(() => {
    if (!mapRef.current || !markersRef.current) return;

    markersRef.current.clearLayers();

    const bounds = L.latLngBounds([]);
    let hasValidCoords = false;

    filteredFacilities.forEach(fac => {
      const lat = parseFloat(fac.gisY);
      const lng = parseFloat(fac.gisX);
      if (isNaN(lat) || isNaN(lng) || lat === 0 || lng === 0) return;

      const gradeChar = fac.sfGrade.charAt(0);
      const color = GRADE_CONFIG[gradeChar as keyof typeof GRADE_CONFIG]?.color || '#94a3b8';

      const marker = L.circleMarker([lat, lng], {
        radius: 8,
        fillColor: color,
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8
      });

      marker.bindTooltip(`
        <div class="font-bold text-xs p-1">
          <span class="text-gray-500 mr-1">[${fac.sfGrade}]</span>${fac.facilNm}
        </div>
      `, { direction: 'top', offset: [0, -5] });

      marker.on('click', () => {
        setSelectedFacility(fac);
      });

      marker.addTo(markersRef.current!);
      bounds.extend([lat, lng]);
      hasValidCoords = true;
    });

    if (hasValidCoords && !selectedFacility && filteredFacilities.length > 0) {
      mapRef.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
  }, [filteredFacilities, selectedFacility]);

  // Handle selected facility map focus
  useEffect(() => {
    if (selectedFacility && mapRef.current) {
      const lat = parseFloat(selectedFacility.gisY);
      const lng = parseFloat(selectedFacility.gisX);
      if (!isNaN(lat) && !isNaN(lng)) {
        mapRef.current.setView([lat, lng], 17);
      }
    }
  }, [selectedFacility]);

  // Search/Filter logic
  useEffect(() => {
    let result = [...facilities];
    
    if (searchQuery) {
      result = result.filter(f => 
        f.facilNm.toLowerCase().includes(searchQuery.toLowerCase()) || 
        f.facilAddr.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (gradeFilter !== 'All') {
      result = result.filter(f => f.sfGrade.includes(gradeFilter));
    }

    setFilteredFacilities(result);
  }, [searchQuery, gradeFilter, facilities]);

  // Fetch Data based on location or input
  const loadData = useCallback(async (addr: string, coords?: { lat: number; lng: number }) => {
    setLoading(true);
    try {
      const data = await fetchSafetyFacilities({ facilAddr: addr });
      
      const currentLat = coords?.lat ?? location.lat;
      const currentLng = coords?.lng ?? location.lng;

      const enhanced = data.map(item => ({
        ...item,
        distance: calculateDistance(
          currentLat, 
          currentLng, 
          parseFloat(item.gisY), 
          parseFloat(item.gisX)
        )
      })).sort((a, b) => (a.distance || 0) - (b.distance || 0));

      setFacilities(enhanced);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [location.lat, location.lng]);

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("이 브라우저에서는 위치 정보를 지원하지 않습니다.");
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=ko`);
          const geoData = await res.json();
          const address = geoData.address;
          
          // Get specific area if possible
          const city = address.city || address.province || address.city_district || '';
          const district = address.borough || address.suburb || address.neighbourhood || '';
          const addr = `${city} ${district}`.trim() || '서울특별시';

          setLocation({ lat: latitude, lng: longitude, address: addr, isCustom: false });
          if (mapRef.current) mapRef.current.setView([latitude, longitude], 14);
          loadData(addr, { lat: latitude, lng: longitude });
        } catch (e) {
          console.error(e);
          setLocation(prev => ({ ...prev, address: '서울특별시 (위치 조회 실패)' }));
          loadData('서울특별시');
        } finally {
          setLocationLoading(false);
        }
      },
      (err) => {
        console.error(err);
        setLocation(prev => ({ ...prev, address: '서울특별시 (위치 권한 거부됨)' }));
        loadData('서울특별시');
        setLocationLoading(false);
      },
      { timeout: 10000 }
    );
  };

  const handleManualSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressInput.trim()) return;
    
    setLoading(true);
    try {
      // Find coordinates for the input address
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addressInput)}&limit=1&accept-language=ko`);
      const searchData = await res.json();
      
      if (searchData && searchData.length > 0) {
        const { lat, lon, display_name } = searchData[0];
        const latitude = parseFloat(lat);
        const longitude = parseFloat(lon);
        
        setLocation({ lat: latitude, lng: longitude, address: addressInput, isCustom: true });
        if (mapRef.current) mapRef.current.setView([latitude, longitude], 14);
        loadData(addressInput, { lat: latitude, lng: longitude });
      } else {
        // Just try searching API with the text if geocoding fails
        loadData(addressInput);
      }
    } catch (err) {
      console.error(err);
      loadData(addressInput);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleGetCurrentLocation();
  }, []);

  return (
    <div className="flex h-screen w-full flex-col lg:flex-row overflow-hidden">
      {/* Left Sidebar */}
      <div className="flex flex-col w-full lg:w-[400px] border-r bg-white z-10 shadow-lg relative">
        <header className="p-4 border-b bg-white">
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-blue-600 p-2 rounded-lg">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 tracking-tight">우리 동네 시설물 안전 보안관</h1>
              <p className="text-[10px] text-gray-500 font-medium">실시간(준실시간) 공공시설물 안전 정보</p>
            </div>
          </div>

          <div className="space-y-3">
            {/* Location Status */}
            <div className={`flex items-center gap-2 p-2 rounded-lg text-xs transition-colors ${locationLoading ? 'bg-blue-50 animate-pulse' : 'bg-gray-100'}`}>
              <svg className={`w-4 h-4 ${locationLoading ? 'text-blue-400' : 'text-blue-600'}`} fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
              <span className="flex-1 font-bold truncate text-gray-700">
                {locationLoading ? '위치 확인 중...' : location.address}
              </span>
              <button 
                onClick={handleGetCurrentLocation}
                disabled={locationLoading}
                className="text-[10px] bg-white px-2 py-1 rounded shadow-sm hover:bg-gray-50 text-blue-600 font-bold border disabled:opacity-50"
              >
                {locationLoading ? '...' : '내 위치'}
              </button>
            </div>

            {/* Manual Address Input */}
            <form onSubmit={handleManualSearch} className="relative group">
              <input 
                type="text" 
                placeholder="동네 이름으로 검색 (예: 역삼동)"
                className="w-full pl-9 pr-12 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
              />
              <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              <button type="submit" className="absolute right-2 top-1.5 px-2 py-1 text-[10px] bg-blue-600 text-white rounded font-bold hover:bg-blue-700">
                검색
              </button>
            </form>

            {/* Filter */}
            <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar">
              {['All', 'A', 'B', 'C', 'D', 'E'].map(grade => (
                <button
                  key={grade}
                  onClick={() => setGradeFilter(grade)}
                  className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap border transition-all ${
                    gradeFilter === grade 
                      ? 'bg-blue-600 text-white border-blue-600' 
                      : 'bg-white text-gray-500 border-gray-200 hover:border-blue-300'
                  }`}
                >
                  {grade === 'All' ? '전체 등급' : `${grade}등급`}
                </button>
              ))}
            </div>

            {/* Keyword Search within results */}
            <div className="relative">
              <input 
                type="text" 
                placeholder="결과 내 시설물명 검색"
                className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </header>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto bg-white relative">
          {loading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 z-20">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-2"></div>
              <p className="text-sm text-gray-500 font-medium animate-pulse">데이터 조회 중...</p>
            </div>
          ) : filteredFacilities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-10 text-center animate-fade-in">
              <div className="bg-gray-100 p-4 rounded-full mb-4">
                <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-gray-900 font-bold mb-1">조회된 정보가 없어요</p>
              <p className="text-xs text-gray-500">
                상단의 '동네 이름'으로 직접 검색해보시겠어요?
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {filteredFacilities.map((fac) => (
                <FacilityCard 
                  key={fac.facilNo} 
                  facility={fac} 
                  onClick={setSelectedFacility}
                  isSelected={selectedFacility?.facilNo === fac.facilNo}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Map View */}
      <div className="flex-1 relative">
        <div id="map-container" className="h-full w-full z-0"></div>
        
        {/* Floating Controls */}
        <div className="absolute top-4 left-4 z-[500] flex flex-col gap-2 pointer-events-none">
          <div className="bg-white/95 backdrop-blur px-3 py-2 rounded-lg shadow-xl border border-gray-100 text-[10px] space-y-1 pointer-events-auto">
            <div className="font-bold text-gray-900 border-b pb-1 mb-1 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              범례 (안전등급)
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#10b981]"></span>
                <span className="text-gray-600">A (최상)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#3b82f6]"></span>
                <span className="text-gray-600">B (양호)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#f59e0b]"></span>
                <span className="text-gray-600">C (보통)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#ef4444]"></span>
                <span className="text-gray-600">D~E (위험)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Overlay */}
      {selectedFacility && (
        <DetailPanel 
          facility={selectedFacility} 
          onClose={() => setSelectedFacility(null)} 
        />
      )}
    </div>
  );
};

export default App;
