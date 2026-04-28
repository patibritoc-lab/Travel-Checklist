export type TripTypeId =
  | "beach"
  | "snow"
  | "camping"
  | "city"
  | "business"
  | "road_trip"
  | "long_haul";

export type ChecklistItem = {
  id: string;
  title: string;
  category: string;
  done: boolean;
  dueAt?: string;
  updatedAt: number;
};

export type ShareRole = "viewer" | "editor";

export type Trip = {
  id: string;
  name: string;
  template: TripTypeId;
  startDate: string;
  endDate: string;
  passportCountry: string;
  destinationCountry: string;
  items: ChecklistItem[];
  createdAt: number;
  updatedAt?: number;
  shareId?: string;
  viewerToken?: string;
  editorToken?: string;
  lastPushedToShareAt?: number;
};

export type UserSession = {
  userId: string;
  email: string;
  loggedInAt: number;
};

export type ItemFilter = "all" | "open" | "done" | "due_soon";

export type SharePayload = {
  id: string;
  tripName: string;
  items: ChecklistItem[];
  viewerToken: string;
  editorToken: string;
  createdAt: number;
  updatedAt: number;
};
