
export interface SafetyFacility {
  facilNo: string;
  facilNm: string;
  facilGbn: string;
  facilKind: string;
  cplYmd: string;
  sfGrade: string;
  facilClass: string;
  facilAddr: string;
  nextPcchkArrvlYmd: string;
  lastChckDignYmd: string;
  gisX: string;
  gisY: string;
  arNo?: string;
  no: string;
  distance?: number; // Calculated distance in km
}

export interface ApiResponse {
  response: {
    header: {
      resultCode: string;
      resultMsg: string;
    };
    body: {
      items: {
        item: SafetyFacility[];
      };
      numOfRows: string;
      pageNo: string;
      totalCount: string;
    };
  };
}

export type SafetyGrade = 'A' | 'B' | 'C' | 'D' | 'E' | 'Unknown';

export interface LocationState {
  lat: number;
  lng: number;
  address: string;
  isCustom: boolean;
}
