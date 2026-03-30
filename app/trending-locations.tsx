import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { homeService } from '@/services/homeService';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function TrendingLocationsScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const [locations, setLocations] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchLocations();
    }, []);

    const fetchLocations = async () => {
        try {
            setIsLoading(true);
            const response = await homeService.getHomeData(token);
            if (response.success && response.data.trending_locations) {
                setLocations(response.data.trending_locations);
            }
        } catch (error) {
            console.error('Failed to fetch locations:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft size={28} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Trending Locations</Text>
                <View style={{ width: 44 }} />
            </View>

            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.grid}>
                        {locations.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                style={styles.locationCard}
                                onPress={() => router.push({ pathname: '/search-results', params: { location: item.location } })}
                            >
                                <Image source={{ uri: item.image }} style={styles.locationImage} />
                                <View style={styles.locationInfo}>
                                    <Text style={styles.locationName}>{item.location}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                </ScrollView>
            )}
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
        paddingHorizontal: 16,
        height: 60,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    backBtn: {
        width: 44,
        height: 44,
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: 16,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    locationCard: {
        width: '48%',
        marginBottom: 20,
        borderRadius: 16,
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
        overflow: 'hidden',
    },
    locationImage: {
        width: '100%',
        height: 120,
    },
    locationInfo: {
        padding: 12,
    },
    locationName: {
        fontSize: 14,
        fontWeight: '700',
        textAlign: 'center',
    },
});
