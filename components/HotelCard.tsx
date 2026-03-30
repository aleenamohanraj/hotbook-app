import { Colors } from '@/constants/theme';
import { useSaved } from '@/context/SavedContext';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Heart, MapPin, Share2, Star } from 'lucide-react-native';
import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

interface HotelCardProps {
    hotel: {
        id: string;
        name: string;
        location: string;
        distance?: string;
        rating: number;
        price: number;
        discount?: number;
        photos: string[];
        isFreeCancellation: boolean;
        isWifi: boolean;
        isBreakfast: boolean;
    };
    onPress: () => void;
    onSavePress?: () => void;
    horizontal?: boolean;
    showShare?: boolean;
}

export default function HotelCard({ hotel, onPress, onSavePress, horizontal = false, showShare = false }: HotelCardProps) {
    const cardWidth = horizontal ? width * 0.75 : '100%';
    const { isSavedInAnyCollection } = useSaved();
    const isSaved = isSavedInAnyCollection(hotel.id);

    const handleHeartPress = () => {
        if (onSavePress) {
            onSavePress();
        }
    };

    return (
        <TouchableOpacity
            activeOpacity={0.9}
            style={[styles.container, { width: cardWidth }, !horizontal && styles.verticalMargin]}
            onPress={onPress}
        >
            <View style={styles.imageContainer}>
                <Image
                    source={{ uri: hotel.photos[0] }}
                    style={styles.image}
                    contentFit="cover"
                    transition={500}
                />

                <View style={styles.topRightActions}>
                    {showShare && (
                        <TouchableOpacity style={styles.actionButton}>
                            <Share2 size={18} color="#fff" />
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleHeartPress}
                    >
                        <Heart size={20} color={isSaved ? '#EF4444' : '#fff'} fill={isSaved ? '#EF4444' : 'transparent'} />
                    </TouchableOpacity>
                </View>

                <View style={[styles.ratingBadge, styles.imageRatingBadge]}>
                    <Star size={12} color={Colors.gold} fill={Colors.gold} />
                    <Text style={styles.ratingText}>{hotel.rating}</Text>
                </View>

                {hotel.discount && (
                    <View style={styles.discountBadge}>
                        <Text style={styles.discountText}>{hotel.discount}% OFF</Text>
                    </View>
                )}

                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.imageOverlay}
                >
                    <View style={styles.nameContainer}>
                        <Text style={styles.name} numberOfLines={1}>{hotel.name}</Text>
                        <View style={styles.locationContainer}>
                            <MapPin size={12} color="rgba(255,255,255,0.8)" />
                            <Text style={styles.location} numberOfLines={1}>
                                {hotel.location}
                                {hotel.distance ? ` • ${hotel.distance}` : ''}
                            </Text>
                        </View>
                    </View>
                </LinearGradient>
            </View>

            <View style={styles.details}>
                <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                            key={s}
                            size={14}
                            color={s <= Math.floor(hotel.rating) ? Colors.gold : '#CBD5E1'}
                            fill={s <= Math.floor(hotel.rating) ? Colors.gold : 'transparent'}
                            style={{ marginRight: 2 }}
                        />
                    ))}
                </View>

                <View style={styles.priceRow}>
                    <View>
                        <Text style={styles.priceLabel}>Starting from</Text>
                        <Text style={styles.price}>₹{hotel.price}<Text style={styles.perNight}> / night</Text></Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        borderRadius: 24,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
        marginRight: 16,
    },
    verticalMargin: {
        marginBottom: 20,
        marginRight: 0,
    },
    imageContainer: {
        height: 180,
        width: '100%',
        position: 'relative',
    },
    image: {
        flex: 1,
    },
    topRightActions: {
        position: 'absolute',
        top: 16,
        right: 16,
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        backgroundColor: 'rgba(0,0,0,0.3)',
        padding: 8,
        borderRadius: 20,
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
    },
    discountBadge: {
        position: 'absolute',
        top: 16,
        left: 16,
        backgroundColor: Colors.secondary,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    discountText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    imageOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 80,
        justifyContent: 'flex-end',
        padding: 16,
    },
    nameContainer: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    name: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    location: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
        marginLeft: 4,
    },
    details: {
        padding: 16,
    },
    ratingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    ratingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    imageRatingBadge: {
        position: 'absolute',
        top: 16,
        left: 16,
    },
    ratingText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#0F172A',
        marginLeft: 4,
    },
    starsRow: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    priceLabel: {
        fontSize: 10,
        color: Colors.light.textMuted,
        marginBottom: 2,
    },
    price: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    perNight: {
        fontSize: 12,
        fontWeight: 'normal',
        color: Colors.light.textMuted,
    },
});
