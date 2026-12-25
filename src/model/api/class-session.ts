export interface ClassSessionDto {
  name: string;
  instructor: string;
  startTime: string;
  capacity: number;
}

export interface ClassSession {
  id: string;
  href: string;
  '@type': string;
  name: string;
  instructor: string;
  startTime: string;
  capacity: number;
  bookedCount: number;
}
