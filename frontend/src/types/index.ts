export interface Location {
  id: string;
  name: string;
}

export interface Tour {
  id: string;
  origin: Location;
  destination: Location;
  startDate: string;
  endDate: string;
  title: string;
  fleetVehicle: string;
  price: number;
  availableSeats: number;
  capacity: number;
  insurance: boolean;
  options: string[];
  image: string;
}

export interface AuthUser {
  id: string;
  firstName?: string;
  lastName?: string;
  mobile: string;
}

export interface UserProfile {
  id: string;
  mobile: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  gender?: "male" | "female";
  birthDate?: string;
  nationalCode?: string;
  payment?: {
    shaba_code?: string;
    debitCard_code?: string;
    accountIdentifier?: string;
  };
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: string;
  orderCode?: string;
  createdAt: string;
}

export interface TourFilters {
  originId?: string;
  destinationId?: string;
  startDate?: string;
  endDate?: string;
}

export interface OrderPayload {
  nationalCode: string;
  fullName: string;
  gender: "male" | "female";
  birthDate: string;
}
