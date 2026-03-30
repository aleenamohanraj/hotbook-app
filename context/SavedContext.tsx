import { useAuth } from '@/context/AuthContext';
import { WishlistItem, wishlistService } from '@/services/wishlistService';
import React, { createContext, useContext, useEffect, useState } from 'react';

export interface Collection {
    id: string | number;
    name: string;
    thumbnail: string;
    itemCount: number;
    itemIds: string[]; // Hotel IDs contained in this wishlist
}

interface SavedContextType {
    collections: WishlistItem[];
    refreshCollections: () => Promise<void>;
    isSavedInAnyCollection: (itemId: string | number) => boolean;
    addSavedId: (itemId: string | number) => void;
    isLoading: boolean;
}

const SavedContext = createContext<SavedContextType | undefined>(undefined);

export const SavedProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { token } = useAuth();
    const [collections, setCollections] = useState<WishlistItem[]>([]);
    const [savedHotelIds, setSavedHotelIds] = useState<Set<string | number>>(new Set());
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (token) {
            loadSavedData();
        } else {
            setCollections([]);
            setSavedHotelIds(new Set());
        }
    }, [token]);

    const loadSavedData = async () => {
        if (!token) return;

        try {
            setIsLoading(true);
            const response = await wishlistService.getWishlists(token);
            if (response.status === 'success') {
                setCollections(response.data);

                // Fetch hotels for each wishlist to build the "all saved IDs" set
                const allIds = new Set<string | number>();
                const promises = response.data.map((wishlist: WishlistItem) =>
                    wishlistService.getWishlistHotels(wishlist.id, token)
                        .then((res: any) => {
                            if (res.status === 'success' && res.data) {
                                res.data.forEach((hotel: any) => allIds.add(hotel.id));
                            }
                        })
                        .catch((err: any) => console.error(`Failed to fetch hotels for wishlist ${wishlist.id}`, err))
                );

                await Promise.all(promises);
                setSavedHotelIds(allIds);
            }
        } catch (e: any) {
            if (e?.status !== 401) {
                console.error('Failed to load saved lists', e);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const isSavedInAnyCollection = (itemId: string | number) => {
        return savedHotelIds.has(itemId) || savedHotelIds.has(itemId.toString()) || savedHotelIds.has(Number(itemId));
    };

    const addSavedId = (itemId: string | number) => {
        setSavedHotelIds(prev => new Set([...prev, itemId]));
    };

    return (
        <SavedContext.Provider value={{
            collections,
            refreshCollections: loadSavedData,
            isSavedInAnyCollection,
            addSavedId,
            isLoading
        }}>
            {children}
        </SavedContext.Provider>
    );
};

export const useSaved = () => {
    const context = useContext(SavedContext);
    if (!context) throw new Error('useSaved must be used within SavedProvider');
    return context;
};
