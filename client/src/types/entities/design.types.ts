export type DesignStatus =
  | "DRAFT"
  | "SENT"
  | "IN_REVIEW"
  | "APPROVED"
  | "REVISION_REQUESTED";

export type PlacementPosition =
  | "FRONT"
  | "BACK"
  | "LEFT_SLEEVE"
  | "RIGHT_SLEEVE";

export interface DesignPlacement {
  id: string;
  revisionId: string;
  position: PlacementPosition;
  xPosition: number;
  yPosition: number;
  scale: number;
  rotation: number;
  notes?: string | null;
}

export interface DesignRevision {
  id: string;
  designId: string;
  revisionNumber?: number;
  versionNumber?: number;
  mockupUrl?: string;
  fileUrl?: string;
  filePngUrl?: string | null;
  fileSvgUrl?: string | null;
  fileOriginalUrl?: string | null;
  vectorUrl?: string | null;
  notes?: string | null;
  createdAt: string;
  placement?: DesignPlacement | null;
}

export interface DesignOrder {
  id: string;
  orderNumber: string;
  sablonTechnique?: string | null;
  colorCount?: number | null;
  estimatedProductionTime?: string | null;
  materialStandard?: string | null;
  customer?: {
    id: string;
    name: string;
    phone: string;
  };
}

export interface Design {
  id: string;
  orderId: string;
  title: string;
  status: DesignStatus;
  activeVersion?: number;
  notes?: string | null;
  publicToken?: string | null;
  createdAt: string;
  updatedAt: string;
  order?: DesignOrder;
  revisions?: DesignRevision[];
  latestRevision?: DesignRevision | null;
}

export interface CreateDesignInput {
  orderId: string;
  title?: string;
  notes?: string;
}

export interface UpdateDesignStatusInput {
  status: DesignStatus;
  notes?: string;
}

export interface SaveDesignPlacementInput {
  position: PlacementPosition;
  xPosition: number;
  yPosition: number;
  scale: number;
  rotation: number;
  notes?: string;
}
