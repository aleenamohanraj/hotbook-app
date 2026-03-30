import React, { createContext, ReactNode, useContext, useState } from 'react';

export interface RoomConfig {
    id: number;
    adults: number;
    children: number;
    infants: number;
}

interface SearchContextType {
    location: string;
    checkIn: string;
    checkOut: string;
    rooms: RoomConfig[];
    setLocation: (location: string) => void;
    setDates: (checkIn: string, checkOut: string) => void;
    setRooms: (rooms: RoomConfig[]) => void;
    totalAdults: number;
    totalChildren: number;
    totalInfants: number;
    totalRooms: number;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export function SearchProvider({ children }: { children: ReactNode }) {
    const [location, setLocation] = useState('');
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [rooms, setRooms] = useState<RoomConfig[]>([
        { id: 1, adults: 2, children: 0, infants: 0 }
    ]);

    const setDates = (cin: string, cout: string) => {
        setCheckIn(cin);
        setCheckOut(cout);
    };

    const totalAdults = rooms.reduce((acc, r) => acc + r.adults, 0);
    const totalChildren = rooms.reduce((acc, r) => acc + r.children, 0);
    const totalInfants = rooms.reduce((acc, r) => acc + r.infants, 0);
    const totalRooms = rooms.length;

    return (
        <SearchContext.Provider
            value={{
                location,
                checkIn,
                checkOut,
                rooms,
                setLocation,
                setDates,
                setRooms,
                totalAdults,
                totalChildren,
                totalInfants,
                totalRooms
            }}
        >
            {children}
        </SearchContext.Provider>
    );
}

export function useSearch() {
    const context = useContext(SearchContext);
    if (context === undefined) {
        throw new Error('useSearch must be used within a SearchProvider');
    }
    return context;
}
