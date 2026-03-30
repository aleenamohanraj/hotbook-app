import { Colors } from '@/constants/theme';
import { Image } from 'expo-image';
import { BedDouble } from 'lucide-react-native';
import React, { useState } from 'react';
import { LayoutAnimation, Platform, StyleSheet, Text, TouchableOpacity, UIManager, View } from 'react-native';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

export interface Booking {
    id: number;
    booking_number: string;
    property_name: string;
    location: string;
    property_image: string;
    check_in: string;
    check_out: string;
    check_in_time: string;
    check_out_time: string;
    guests_label: string;
    status: string;
    stay_status: string;
    property_id: number;
}

interface BookingCardProps {
    booking: Booking;
    onManage?: () => void;
    onDownload?: () => void;
    onReview?: () => void;
    isInitiallyExpanded?: boolean;
}

export default function BookingCard({ booking, onManage, onDownload, onReview, isInitiallyExpanded = false }: BookingCardProps) {
    const [isExpanded, setIsExpanded] = useState(isInitiallyExpanded);

    const toggleExpand = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setIsExpanded(!isExpanded);
    };

    const stayLower = booking.stay_status?.toLowerCase() || '';
    const statusLower = booking.status?.toLowerCase() || '';

    const isAwaiting = stayLower === 'upcoming' || statusLower === 'confirmed';
    const isCompleted = stayLower === 'completed' || stayLower === 'checked-out';
    const isCancelled = statusLower === 'cancelled' || stayLower === 'cancelled';

    return (
        <View style={styles.container}>
            <TouchableOpacity activeOpacity={0.9} onPress={toggleExpand} style={styles.cardHeader}>
                {/* Image Section with Overlays */}
                <View style={styles.imageWrapper}>
                    <Image
                        source={{ uri: booking.property_image }}
                        style={styles.image}
                    />

                    {/* Top left overlay: Booking ID */}
                    <View style={styles.idOverlay}>
                        <Text style={styles.idText}>Booking ID : {booking.booking_number}</Text>
                    </View>

                    {/* Top right overlay: Type tag */}
                    <View style={styles.typeOverlay}>
                        <Text style={styles.typeText}>Stay</Text>
                        <View style={styles.typeIconContainer}>
                            <BedDouble size={14} color={Colors.primary} />
                        </View>
                    </View>

                    {/* Bottom Left overlay: Location & Quick info */}
                    <View style={styles.locationOverlay}>
                        <Text style={styles.locationTitle}>{booking.location}</Text>
                        <Text style={styles.dateText}>{booking.check_in} - {booking.check_out}</Text>
                        <Text style={styles.hotelCount}>1 Hotel</Text>
                    </View>
                </View>
            </TouchableOpacity>

            {/* Details Section (Only visible when expanded) */}
            {isExpanded && (
                <View style={styles.detailsContainer}>
                    <View style={styles.row}>
                        <Text style={styles.hotelName}>{booking.property_name}</Text>
                        <Text style={styles.guestInfo}>{booking.guests_label}</Text>
                    </View>
                    <Text style={styles.fullLocation}>{booking.location}</Text>

                    <View style={styles.ioRow}>
                        <View style={styles.ioCol}>
                            <Text style={styles.ioLabel}>Check In</Text>
                            <Text style={styles.ioTime}>{booking.check_in}{"\n"}{booking.check_in_time}</Text>
                        </View>
                        <View style={styles.ioCol}>
                            <Text style={styles.ioLabel}>Check Out</Text>
                            <Text style={styles.ioTime}>{booking.check_out}{"\n"}{booking.check_out_time}</Text>
                        </View>
                    </View>

                    {/* Actions */}
                    <View style={styles.actionsRow}>
                        {isAwaiting && (
                            <>
                                <TouchableOpacity style={styles.whiteBtn} onPress={onDownload}>
                                    <Text style={styles.whiteBtnText}>Download Invoice</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.redBtn} onPress={onManage}>
                                    <Text style={styles.redBtnText}>View Booking</Text>
                                </TouchableOpacity>
                            </>
                        )}

                        {isCompleted && (
                            <>
                                <TouchableOpacity style={styles.whiteBtn} onPress={onDownload}>
                                    <Text style={styles.whiteBtnText}>Download Invoice</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.redBtn} onPress={onReview}>
                                    <Text style={styles.redBtnText}>Review Booking</Text>
                                </TouchableOpacity>
                            </>
                        )}

                        {isCancelled && (
                            <View style={styles.cancelledBadge}>
                                <Text style={styles.cancelledText}>Cancelled</Text>
                            </View>
                        )}
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        borderRadius: 30,
        marginBottom: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 4,
    },
    cardHeader: {
        width: '100%',
    },
    imageWrapper: {
        height: 180,
        width: '100%',
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    idOverlay: {
        position: 'absolute',
        top: 15,
        left: 15,
        backgroundColor: 'rgba(255, 255, 255, 0.4)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
    },
    idText: {
        fontSize: 10,
        color: '#fff',
        fontWeight: '700',
    },
    typeOverlay: {
        position: 'absolute',
        top: 15,
        right: 15,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        paddingLeft: 12,
        paddingRight: 4,
        paddingVertical: 4,
        borderRadius: 20,
    },
    typeText: {
        fontSize: 12,
        fontWeight: '800',
        color: '#0D1B34',
        marginRight: 6,
    },
    typeIconContainer: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    locationOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 15,
        backgroundColor: 'rgba(0,0,0,0.2)',
    },
    locationTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#fff',
    },
    dateText: {
        fontSize: 12,
        color: '#fff',
        fontWeight: '500',
    },
    hotelCount: {
        fontSize: 10,
        color: '#fff',
    },
    detailsContainer: {
        padding: 20,
        backgroundColor: '#fff',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    hotelName: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
    },
    guestInfo: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    fullLocation: {
        fontSize: 14,
        color: '#94A3B8',
        marginBottom: 16,
    },
    ioRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#F1F5F9',
        borderStyle: 'dotted',
        marginBottom: 20,
    },
    ioCol: {
        flex: 1,
    },
    ioLabel: {
        fontSize: 14,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 4,
    },
    ioTime: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
        lineHeight: 18,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    whiteBtn: {
        flex: 1,
        height: 48,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center',
    },
    whiteBtnText: {
        color: Colors.primary,
        fontSize: 14,
        fontWeight: '700',
    },
    redBtn: {
        flex: 1,
        height: 48,
        backgroundColor: Colors.primary,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    redBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
    },
    cancelledBadge: {
        flex: 1,
        height: 48,
        backgroundColor: '#FEE2E2',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelledText: {
        color: Colors.primary,
        fontSize: 14,
        fontWeight: '700',
    },
});
