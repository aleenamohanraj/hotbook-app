import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { PropertyRoomsData, propertyService, Room, RoomAmenity } from '@/services/propertyService';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    ArrowLeft,
    Bath,
    Bed,
    CheckCircle2,
    Info,
    Maximize2,
    Tv,
    VolumeX,
    Waves,
    Wifi,
    Wind
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

const iconMap: { [key: string]: any } = {
    'Free WiFi': Wifi,
    'Air Conditioning': Wind,
    'Flat-screen TV': Tv,
    'Balcony': Maximize2,
    'Shower': Bath,
    'Bathtub': Bath,
    'Sea view': Waves,
    '1 King Bed': Bed,
    '1 Double Bed': Bed,
    'Soundproofing': VolumeX,
    'Pool': Waves,
    'default': Info
};

const getAmenityIcon = (name: string) => {
    return iconMap[name] || iconMap['default'];
};

export default function SelectHotelRoomScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const { token } = useAuth();
    const [roomsData, setRoomsData] = useState<PropertyRoomsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [expandedRooms, setExpandedRooms] = useState<{ [key: number]: boolean }>({});

    useEffect(() => {
        if (id) {
            fetchRooms();
        }
    }, [id]);

    const toggleAmenities = (roomId: number) => {
        setExpandedRooms(prev => ({
            ...prev,
            [roomId]: !prev[roomId]
        }));
    };

    const fetchRooms = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await propertyService.getPropertyRooms(id as string, token);
            if (response.status === 'success') {
                setRoomsData(response.data);
            } else {
                setError('Failed to load rooms');
            }
        } catch (err: any) {
            console.error('Error fetching rooms:', err);
            setError(err.message || 'An error occurred while fetching rooms');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    if (error || !roomsData) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error || 'Rooms not found'}</Text>
                <TouchableOpacity onPress={fetchRooms} style={styles.retryBtn}>
                    <Text style={{ color: '#fff' }}>Retry</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <SafeAreaView style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBackBtn}>
                    <ArrowLeft size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{roomsData.property_name}</Text>
                <View style={{ width: 44 }} />
            </SafeAreaView>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {roomsData.rooms.map((room: Room) => {
                    const isExpanded = expandedRooms[room.id];
                    const displayedAmenities = isExpanded ? room.amenities : room.amenities.slice(0, 3);

                    return (
                        <View key={room.id} style={styles.roomCard}>
                            <View style={styles.roomHeader}>
                                <View style={styles.roomHeaderLeft}>
                                    <Text style={styles.roomName}>{room.room_type}</Text>
                                    <Text style={styles.roomGuests}>{room.capacity}</Text>
                                </View>
                            </View>

                            <View style={styles.roomInfoRow}>
                                <View style={styles.amenityList}>
                                    <View style={styles.amenityItem}>
                                        <Bed size={16} color="#64748B" />
                                        <Text style={styles.amenityText}>{room.bed_info}</Text>
                                    </View>
                                    {displayedAmenities.map((item: RoomAmenity, idx: number) => {
                                        const Icon = getAmenityIcon(item.name);
                                        return (
                                            <View key={idx} style={styles.amenityItem}>
                                                <Icon size={16} color="#64748B" />
                                                <Text style={styles.amenityText}>{item.name}</Text>
                                            </View>
                                        );
                                    })}
                                    {room.amenities.length > 3 && (
                                        <TouchableOpacity onPress={() => toggleAmenities(room.id)}>
                                            <Text style={styles.seeMore}>
                                                {isExpanded ? 'See Less' : `+ ${room.amenities.length - 3} More Amenities`}
                                            </Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                                <Image source={{ uri: room.image }} style={styles.roomThumbnail} />
                            </View>

                            <View style={styles.pricingSection}>
                                {room.cancellation_policy && (
                                    <View style={styles.policyRow}>
                                        <CheckCircle2 size={16} color="#22C55E" />
                                        <Text style={styles.policyText}>{room.cancellation_policy}</Text>
                                    </View>
                                )}
                                <View style={styles.policyRow}>
                                    <CheckCircle2 size={16} color="#22C55E" />
                                    <Text style={styles.policyText}>{room.payment_method}</Text>
                                </View>


                                <View style={styles.priceRow}>
                                    <Text style={styles.priceValue}>₹{room.pricing.final_price}</Text>
                                    {room.pricing.is_offer && room.pricing.discount_percentage && (
                                        <View style={styles.discountBadge}>
                                            <Text style={styles.discountText}>{room.pricing.discount_percentage}</Text>
                                        </View>
                                    )}
                                </View>
                                {room.pricing.is_offer && (
                                    <Text style={styles.originalPriceText}>
                                        Original Price: <Text style={{ textDecorationLine: 'line-through' }}>₹{room.pricing.original_price}</Text>
                                    </Text>
                                )}
                                <Text style={styles.nightInfo}>Per Night • {room.pricing.currency}</Text>
                            </View>

                            <TouchableOpacity
                                style={styles.selectBtn}
                                onPress={() => router.push({
                                    pathname: '/booking-checkout',
                                    params: { roomId: room.id, propertyId: id }
                                })}
                            >
                                <Text style={styles.selectBtnText}>Select</Text>
                            </TouchableOpacity>
                        </View>
                    );
                })}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F2',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FAF7F2',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    errorText: {
        fontSize: 16,
        color: '#EF4444',
        textAlign: 'center',
        marginBottom: 16,
        fontWeight: '600',
    },
    retryBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 15,
        backgroundColor: '#fff',
    },
    headerBackBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
        textTransform: 'capitalize',
    },
    scrollContent: {
        padding: 20,
        gap: 20,
    },
    roomCard: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    roomHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    roomHeaderLeft: {
        marginBottom: 15,
    },
    roomName: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 4,
    },
    roomGuests: {
        fontSize: 14,
        color: '#94A3B8',
        fontWeight: '600',
    },
    roomInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    amenityList: {
        flex: 1,
        gap: 10,
    },
    amenityItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    amenityText: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '600',
    },
    seeMore: {
        fontSize: 13,
        color: '#3B82F6',
        fontWeight: '700',
        marginTop: 5,
    },
    roomThumbnail: {
        width: 100,
        height: 100,
        borderRadius: 16,
    },
    pricingSection: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#FFF1F2',
        borderRadius: 16,
        padding: 15,
        marginBottom: 20,
    },
    policyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 10,
    },
    policyText: {
        fontSize: 12,
        color: '#22C55E',
        fontWeight: '600',
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    priceValue: {
        fontSize: 18,
        fontWeight: '900',
        color: '#000',
    },
    taxValue: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
    },
    discountBadge: {
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        marginLeft: 10,
    },
    discountText: {
        fontSize: 10,
        color: '#22C55E',
        fontWeight: '800',
    },
    originalPriceText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
        marginBottom: 4,
    },
    nightInfo: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '600',
    },
    selectBtn: {
        width: '100%',
        height: 54,
        borderRadius: 27,
        borderWidth: 1,
        borderColor: '#FB7185',
        justifyContent: 'center',
        alignItems: 'center',
    },
    selectBtnText: {
        color: '#ED3F5E',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
