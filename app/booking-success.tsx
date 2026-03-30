import { useAuth } from '@/context/AuthContext';
import { BookingDetailsResponse, bookingService } from '@/services/bookingService';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check, Star } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const { width } = Dimensions.get('window');

const ZigZagEdge = ({ position = 'top' }: { position?: 'top' | 'bottom' }) => {
    const points = [];
    const toothWidth = 15;
    const toothHeight = 8;
    const count = Math.ceil(width / toothWidth);

    for (let i = 0; i <= count * 2; i++) {
        const x = (i * toothWidth) / 2;
        const y = i % 2 === 0 ? 0 : toothHeight;
        points.push(`${x},${position === 'top' ? y : toothHeight - y}`);
    }

    return (
        <View style={[styles.zigzagContainer, position === 'bottom' ? styles.zigzagBottom : styles.zigzagTop]}>
            <Svg height={toothHeight} width={width} viewBox={`0 0 ${width} ${toothHeight}`}>
                <Path d={`M 0 ${position === 'top' ? toothHeight : 0} L ${points.join(' ')} L ${width} ${position === 'top' ? toothHeight : 0} Z`} fill="#fff" />
            </Svg>
        </View>
    );
};

export default function BookingSuccessScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const { bookingId } = useLocalSearchParams();
    const [bookingData, setBookingData] = useState<BookingDetailsResponse['data'] | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (bookingId) {
            fetchBookingDetails();
        }
    }, [bookingId]);

    const fetchBookingDetails = async () => {
        try {
            setIsLoading(true);
            const response = await bookingService.getBookingDetails(bookingId as string, token);
            if (response.status === 'success') {
                setBookingData(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch booking details:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <View style={{ flex: 1, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#ED3F5E" />
            </View>
        );
    }

    if (!bookingData) return null;

    const { booking_details, room_details, guest_details } = bookingData;
    const primaryGuest = guest_details[0];

    return (
        <View style={styles.container}>
            <SafeAreaView style={styles.content}>
                {/* Success Icon */}
                <View style={styles.successIconWrapper}>
                    <View style={styles.successHalo}>
                        <View style={styles.successCircle}>
                            <Check size={48} color="#fff" strokeWidth={4} />
                        </View>
                    </View>
                </View>

                <Text style={styles.successTitle}>Booking Successful</Text>

                {/* Jagged Receipt Card */}
                <View style={styles.receiptWrapper}>
                    <ZigZagEdge position="top" />
                    <View style={styles.receiptMain}>
                        <View style={styles.hotelInfoRow}>
                            <View style={styles.hotelDetails}>
                                <Text style={styles.hotelName}>{room_details.property_name}</Text>
                                <Text style={styles.hotelArea}>{room_details.city}, {room_details.state}</Text>
                                <View style={styles.starsRow}>
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <Star
                                            key={s}
                                            size={12}
                                            color={s <= room_details.rating ? "#000" : "#E2E8F0"}
                                            fill={s <= room_details.rating ? "#000" : "#E2E8F0"}
                                            style={{ marginRight: 2 }}
                                        />
                                    ))}
                                </View>
                                <View style={styles.certifiedPill}>
                                    <Image source={{ uri: 'https://cdn-icons-png.flaticon.com/512/11104/11104192.png' }} style={styles.badgeIcon} />
                                    <Text style={styles.certifiedText}>Hotbook Certified</Text>
                                </View>
                            </View>
                            <Image source={{ uri: room_details.property_image }} style={styles.hotelThumbnail} />
                        </View>

                        <View style={styles.zigDividerContainer}>
                            <Svg height="10" width="100%" viewBox="0 0 300 10">
                                <Path d="M 0 5 H 300" stroke="#F1F5F9" strokeWidth="2" strokeDasharray="5,5" />
                            </Svg>
                        </View>

                        <View style={styles.bookingDetailsBlock}>
                            <Text style={styles.sectionHeading}>Booking Details</Text>
                            <View style={styles.dateRow}>
                                <View style={styles.dateCol}>
                                    <Text style={styles.dateLabel}>Check-In Date</Text>
                                    <Text style={styles.dateValue}>{booking_details.check_in}</Text>
                                </View>
                                <View style={styles.dateCol}>
                                    <Text style={styles.dateLabel}>Check-Out Date</Text>
                                    <Text style={styles.dateValue}>{booking_details.check_out}</Text>
                                </View>
                            </View>

                            <View style={styles.metaRow}>
                                <Text style={styles.metaLabel}>{booking_details.rooms_count}× {room_details.room_type} Room</Text>
                                <Text style={styles.metaValue}>{booking_details.adults_count} Adults & {booking_details.children_count} Children</Text>
                            </View>

                            <View style={styles.metaRow}>
                                <Text style={styles.metaLabel}>Primary Guest</Text>
                                <Text style={styles.metaValue}>{primaryGuest.first_name} {primaryGuest.last_name}</Text>
                            </View>
                        </View>
                    </View>
                    <ZigZagEdge position="bottom" />
                </View>

                <View style={styles.buttonRow}>
                    <TouchableOpacity onPress={() => router.replace('/(tabs)')} style={styles.outlineBtn}>
                        <Text style={styles.outlineBtnText}>Go to Home</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => router.replace({
                            pathname: '/booking-details/[id]',
                            params: { id: bookingId as string }
                        })}
                        style={styles.outlineBtn}
                    >
                        <Text style={styles.outlineBtnText}>View My Booking</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.footerBranding}>
                    <Text style={styles.poweredBy}>Powered By</Text>
                    <View style={styles.partnersRow}>
                        <Image source={{ uri: 'https://images.rawpixel.com/image_png_800/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIzLTMvcm01YmF0Y2gtZGVzaWduLTE5OS5wbmcucG5n.png' }} style={styles.partnerLogo} />
                    </View>
                </View>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    content: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 40,
    },
    successIconWrapper: {
        marginBottom: 20,
    },
    successHalo: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#DCFCE7',
        justifyContent: 'center',
        alignItems: 'center',
    },
    successCircle: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: '#22C55E',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#22C55E',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 8,
    },
    successTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 40,
    },
    receiptWrapper: {
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 10,
        marginBottom: 30,
    },
    zigzagContainer: {
        width: '100%',
        zIndex: 1,
    },
    zigzagTop: {
        marginBottom: -1,
    },
    zigzagBottom: {
        marginTop: -1,
    },
    receiptMain: {
        backgroundColor: '#fff',
        padding: 25,
    },
    hotelInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    hotelDetails: {
        flex: 1,
    },
    hotelName: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 4,
    },
    hotelArea: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
        marginBottom: 8,
    },
    starsRow: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    certifiedPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF1F2',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 15,
        alignSelf: 'flex-start',
        gap: 5,
    },
    badgeIcon: {
        width: 14,
        height: 14,
    },
    certifiedText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#ED3F5E',
    },
    hotelThumbnail: {
        width: 90,
        height: 90,
        borderRadius: 16,
    },
    zigDividerContainer: {
        marginVertical: 25,
        alignItems: 'center',
    },
    bookingDetailsBlock: {
        gap: 15,
    },
    sectionHeading: {
        fontSize: 14,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 5,
    },
    dateRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    dateCol: {
        flex: 1,
    },
    dateLabel: {
        fontSize: 10,
        color: '#CBD5E1',
        fontWeight: '600',
        marginBottom: 5,
    },
    dateValue: {
        fontSize: 15,
        fontWeight: '800',
        color: '#0D1B34',
    },
    metaRow: {
        gap: 4,
    },
    metaLabel: {
        fontSize: 10,
        color: '#CBD5E1',
        fontWeight: '600',
    },
    metaValue: {
        fontSize: 15,
        fontWeight: '800',
        color: '#0D1B34',
    },
    buttonRow: {
        flexDirection: 'row',
        gap: 15,
        width: '100%',
        marginBottom: 40,
    },
    outlineBtn: {
        flex: 1,
        height: 54,
        borderRadius: 27,
        borderWidth: 1,
        borderColor: '#FB7185',
        justifyContent: 'center',
        alignItems: 'center',
    },
    outlineBtnText: {
        color: '#ED3F5E',
        fontSize: 14,
        fontWeight: '700',
    },
    footerBranding: {
        alignItems: 'center',
    },
    poweredBy: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500',
        marginBottom: 10,
    },
    partnersRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    partnerLogo: {
        width: 60,
        height: 20,
        resizeMode: 'contain',
    },
    brandSeparator: {
        width: 1,
        height: 20,
        backgroundColor: '#E2E8F0',
    },
});
