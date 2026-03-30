import { Colors } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { ArrowLeft, BedDouble } from 'lucide-react-native';
import React from 'react';
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const ABOUT_TEXT = `Hotbook is a smart and user-friendly hotel booking app designed to make travel planning simple and hassle-free. It helps users discover, compare, and book the best stays across various destinations with ease. With a clean and intuitive interface, Hotbook ensures a smooth experience from searching hotels to completing bookings.

Users can explore detailed hotel listings, view images, check ratings, and find the best deals available. The app also allows users to save their favorite hotels into personalized lists for quick access later. Managing bookings is easy with categorized views such as upcoming, completed, and cancelled stays.

Hotbook also includes a co-traveler feature, enabling users to store details of family and friends to speed up the booking process. With features like invoice downloads, exclusive offers, and secure booking management, Hotbook provides everything needed for a convenient travel experience.

Our goal is to make hotel booking faster, simpler, and more enjoyable for every traveler.`;

export default function AboutScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                    <ArrowLeft size={20} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>About Us</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Logo Section */}
                <View style={styles.logoSection}>
                    <View style={styles.logoCircle}>
                        <BedDouble size={40} color="#fff" />
                    </View>
                    <Text style={styles.brandName}>HotBook</Text>
                    <Text style={styles.version}>V 6.1.21</Text>
                </View>

                {/* Content Section */}
                <View style={styles.contentSection}>
                    <Text style={styles.contentText}>{ABOUT_TEXT}</Text>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    headerBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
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
        fontSize: 20,
        fontWeight: '700',
        color: '#0D1B34',
    },
    scrollContent: {
        paddingHorizontal: 30,
        paddingTop: 30,
        alignItems: 'center',
    },
    logoSection: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
        elevation: 8,
    },
    brandName: {
        fontSize: 42,
        fontWeight: '800',
        color: '#0D1B34',
        letterSpacing: -1,
    },
    version: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
        marginTop: -5,
    },
    contentSection: {
        width: '100%',
    },
    contentText: {
        fontSize: 16,
        lineHeight: 24,
        color: '#334155',
        textAlign: 'center',
        fontWeight: '400',
    },
});
