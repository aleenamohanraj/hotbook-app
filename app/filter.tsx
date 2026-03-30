import { Colors } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ArrowLeft, ChevronDown, ChevronUp, Star } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    PanResponder,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const STAR_RATINGS = [1, 2, 3, 4, 5];
const FACILITIES = [
    'WiFi',
    'Parking',
    'Pool',
    'Restaurant',
    'Gym',
    'Spa',
    'Laundry',
    'Security',
    'Mini Bar',
];
const BEDROOMS = ['1 Bedroom', '2 Bedroom'];

export default function FilterScreen() {
    const router = useRouter();
    const [selectedStars, setSelectedStars] = useState(0);
    const [facilitiesOpen, setFacilitiesOpen] = useState(true);
    const [bedroomsOpen, setBedroomsOpen] = useState(true);
    const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
    const [selectedBedrooms, setSelectedBedrooms] = useState<string[]>([]);

    // Price Slider Logic
    const { width: SCREEN_WIDTH } = Dimensions.get('window');
    const sliderWidth = SCREEN_WIDTH - 80;
    const MAX_VAL = 10000;

    const leftHandle = useRef(new Animated.Value(0)).current;
    const rightHandle = useRef(new Animated.Value(sliderWidth)).current;

    // We maintain state only for the labels to avoid heavy re-renders
    const [minPrice, setMinPrice] = useState(0);
    const [maxPrice, setMaxPrice] = useState(10000);

    // Track real values for logic
    const leftVal = useRef(0);
    const rightVal = useRef(sliderWidth);

    useEffect(() => {
        const leftId = leftHandle.addListener(({ value }) => {
            leftVal.current = value;
            setMinPrice(Math.round((value / sliderWidth) * MAX_VAL));
        });
        const rightId = rightHandle.addListener(({ value }) => {
            rightVal.current = value;
            setMaxPrice(Math.round((value / sliderWidth) * MAX_VAL));
        });
        return () => {
            leftHandle.removeListener(leftId);
            rightHandle.removeListener(rightId);
        };
    }, [sliderWidth]);

    const minPan = useMemo(() => PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
            leftHandle.setOffset(leftVal.current);
            leftHandle.setValue(0);
        },
        onPanResponderMove: (_, gesture) => {
            const nextVal = leftVal.current + gesture.dx;
            if (nextVal >= 0 && nextVal <= rightVal.current - 40) {
                leftHandle.setValue(gesture.dx);
            }
        },
        onPanResponderRelease: () => {
            leftHandle.flattenOffset();
        }
    }), [sliderWidth]);

    const maxPan = useMemo(() => PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
            rightHandle.setOffset(rightVal.current);
            rightHandle.setValue(0);
        },
        onPanResponderMove: (_, gesture) => {
            const nextVal = rightVal.current + gesture.dx;
            if (nextVal >= leftVal.current + 40 && nextVal <= sliderWidth) {
                rightHandle.setValue(gesture.dx);
            }
        },
        onPanResponderRelease: () => {
            rightHandle.flattenOffset();
        }
    }), [sliderWidth]);

    const toggleFacility = (facility: string) => {
        setSelectedFacilities((prev) =>
            prev.includes(facility)
                ? prev.filter((f) => f !== facility)
                : [...prev, facility]
        );
    };

    const toggleBedroom = (bedroom: string) => {
        setSelectedBedrooms((prev) =>
            prev.includes(bedroom)
                ? prev.filter((b) => b !== bedroom)
                : [...prev, bedroom]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={20} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Filter</Text>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Star Ratings */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Star Ratings</Text>
                    <View style={styles.starsRow}>
                        {STAR_RATINGS.map((star) => (
                            <TouchableOpacity
                                key={star}
                                style={[
                                    styles.starBtn,
                                    selectedStars === star && styles.starBtnActive,
                                ]}
                                onPress={() => setSelectedStars(star)}
                            >
                                <Star
                                    size={16}
                                    color={selectedStars === star ? '#fff' : '#F59E0B'}
                                    fill={selectedStars === star ? '#fff' : 'transparent'}
                                    style={{ marginRight: 4 }}
                                />
                                <Text
                                    style={[
                                        styles.starText,
                                        selectedStars === star && styles.starTextActive,
                                    ]}
                                >
                                    {star}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Price</Text>
                    <Text style={styles.priceRangeText}>₹ {minPrice} - ₹ {maxPrice}</Text>
                    <View style={styles.sliderContainer}>
                        <View style={styles.sliderTrack} />
                        <Animated.View style={[
                            styles.sliderActiveTrack,
                            {
                                left: leftHandle,
                                width: Animated.add(rightHandle, Animated.multiply(leftHandle, -1))
                            }
                        ]} />
                        <Animated.View
                            {...minPan.panHandlers}
                            style={[styles.sliderHandle, { left: leftHandle }]}
                        >
                            <View style={styles.sliderHandleDot} />
                        </Animated.View>
                        <Animated.View
                            {...maxPan.panHandlers}
                            style={[styles.sliderHandle, { left: rightHandle }]}
                        >
                            <View style={styles.sliderHandleDot} />
                        </Animated.View>
                    </View>
                </View>

                {/* Facilities Section */}
                <View style={styles.section}>
                    <TouchableOpacity
                        style={styles.sectionHeader}
                        onPress={() => setFacilitiesOpen(!facilitiesOpen)}
                    >
                        <Text style={styles.sectionTitle}>Facilities</Text>
                        {facilitiesOpen ? (
                            <ChevronUp size={20} color="#000" />
                        ) : (
                            <ChevronDown size={20} color="#000" />
                        )}
                    </TouchableOpacity>
                    {facilitiesOpen && (
                        <View style={styles.optionsList}>
                            {FACILITIES.map((facility) => (
                                <TouchableOpacity
                                    key={facility}
                                    style={styles.optionItem}
                                    onPress={() => toggleFacility(facility)}
                                >
                                    <Text style={styles.optionLabel}>{facility}</Text>
                                    <View
                                        style={[
                                            styles.checkbox,
                                            selectedFacilities.includes(facility) && styles.checkboxActive,
                                        ]}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>

                {/* Bedrooms Section */}
                <View style={styles.section}>
                    <TouchableOpacity
                        style={styles.sectionHeader}
                        onPress={() => setBedroomsOpen(!bedroomsOpen)}
                    >
                        <Text style={styles.sectionTitle}>Bedrooms</Text>
                        {bedroomsOpen ? (
                            <ChevronUp size={20} color="#000" />
                        ) : (
                            <ChevronDown size={20} color="#000" />
                        )}
                    </TouchableOpacity>
                    {bedroomsOpen && (
                        <View style={styles.optionsList}>
                            {BEDROOMS.map((bedroom) => (
                                <TouchableOpacity
                                    key={bedroom}
                                    style={styles.optionItem}
                                    onPress={() => toggleBedroom(bedroom)}
                                >
                                    <Text style={styles.optionLabel}>{bedroom}</Text>
                                    <View
                                        style={[
                                            styles.checkbox,
                                            selectedBedrooms.includes(bedroom) && styles.checkboxActive,
                                        ]}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Footer Buttons */}
            <View style={styles.footer}>
                <TouchableOpacity style={styles.clearBtn} onPress={() => {
                    setSelectedStars(0);
                    setSelectedFacilities([]);
                    setSelectedBedrooms([]);
                    leftHandle.setValue(0);
                    rightHandle.setValue(sliderWidth);
                    leftVal.current = 0;
                    rightVal.current = sliderWidth;
                }}>
                    <Text style={styles.clearBtnText}>Clear</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.filterBtn}
                    onPress={() => {
                        router.push({
                            pathname: '/search-results',
                            params: {
                                rating: selectedStars || '',
                                min_price: minPrice,
                                max_price: maxPrice,
                                facilities: selectedFacilities.join(','),
                                bedrooms: selectedBedrooms.join(','),
                                refresh: Date.now()
                            }
                        });
                    }}
                >
                    <LinearGradient
                        colors={[Colors.primary, '#FB7185']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.filterGradient}
                    >
                        <Text style={styles.filterBtnText}>Filter</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    backBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0D1B34',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    section: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#FEF3C750', // Very light peach/orange border
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.02,
        shadowRadius: 10,
        elevation: 2,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0D1B34',
    },
    starsRow: {
        flexDirection: 'row',
        marginTop: 15,
        gap: 10,
    },
    starBtn: {
        flex: 1,
        height: 40,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FEE2E2',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
    },
    starBtnActive: {
        backgroundColor: '#FFD3B5', // Peach color from mockup
        borderColor: '#FFD3B5',
    },
    starText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1E293B',
    },
    starTextActive: {
        color: '#000',
    },
    priceRangeText: {
        fontSize: 15,
        color: '#1E293B',
        fontWeight: '700',
        marginTop: 12,
        marginBottom: 24,
    },
    sliderContainer: {
        height: 30,
        justifyContent: 'center',
        position: 'relative',
        marginBottom: 10,
    },
    sliderTrack: {
        height: 4,
        backgroundColor: '#F1F5F9',
        borderRadius: 2,
    },
    sliderActiveTrack: {
        position: 'absolute',
        height: 6, // Slightly thicker track
        backgroundColor: '#F43F5E',
        borderRadius: 3,
    },
    sliderHandle: {
        position: 'absolute',
        width: 44, // Large touch area
        height: 44,
        top: -20, // Center on track
        marginLeft: -22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sliderHandleDot: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.primary,
        borderWidth: 3,
        borderColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 4,
    },
    optionsList: {
        marginTop: 10,
    },
    optionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
    },
    optionLabel: {
        fontSize: 15,
        color: '#64748B',
        fontWeight: '500',
    },
    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 6,
        backgroundColor: '#F1F5F9', // Light grey from mockup
    },
    checkboxActive: {
        backgroundColor: '#F43F5E',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        padding: 20,
        flexDirection: 'row',
        gap: 15,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    clearBtn: {
        flex: 1,
        height: 60,
        borderRadius: 30,
        borderWidth: 1,
        borderColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    clearBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.primary,
    },
    filterBtn: {
        flex: 2,
        height: 60,
        borderRadius: 30,
        overflow: 'hidden',
    },
    filterGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    filterBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
});
