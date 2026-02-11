export interface Location {
    name: string;
    probability: number;
}

export interface BuildingType {
    typeId: string;
    typeName: string;
    locations: Location[];
}

export type TypeList = BuildingType[];
