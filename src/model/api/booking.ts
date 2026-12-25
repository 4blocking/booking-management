import { BookingStatusEnum } from '../../utils/constants';

export interface BookingDto {
  classSessionId: string;
  customerName: string;
}

export interface Booking {
  id: string;
  href: string;
  '@type': string;
  status: BookingStatusEnum;
  classSession: ClassSessionRef;
  relatedParty: RelatedPartyRef[];
}

export interface ClassSessionRef {
  id: string;
  href: string;
  '@referredType': string;
}

export interface RelatedPartyRef {
  id?: string;
  href?: string;
  '@referredType': string;
  name: string;
  role: string;
}
