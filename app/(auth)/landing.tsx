import { Colors } from '@/constants/theme';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { Bed } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Animated, SafeAreaView, StyleSheet, Text, View } from 'react-native';

export default function LandingScreen() {
    const router = useRouter();
    const fadeAnim = new Animated.Value(0);

    useEffect(() => {
        // Request Location permission immediately
        const requestLocation = async () => {
            try {
                await Location.requestForegroundPermissionsAsync();
            } catch (e) {
                console.error("Location request failed", e);
            }
        };
        requestLocation();

        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
        }).start();

        // After 3 seconds, go to login
        const timer = setTimeout(() => {
            router.replace('/login');
        }, 3000);

        return () => clearTimeout(timer);
    }, []);

    return (
        <SafeAreaView style={styles.container}>
            <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
                <View style={styles.logoRow}>
                    <View style={styles.logoCircle}>
                        <View style={styles.bedIconBg}>
                            <Bed size={32} color="#fff" />
                        </View>
                    </View>
                    <Text style={styles.logoText}>HotBook</Text>
                </View>
            </Animated.View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.light.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
    },
    logoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoCircle: {
        width: 65,
        height: 65,
        borderRadius: 33,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    bedIconBg: {
        padding: 2,
        borderBottomWidth: 3,
        borderBottomColor: '#fff',
        borderBottomLeftRadius: 4,
        borderBottomRightRadius: 4,
    },
    logoText: {
        fontSize: 48,
        fontWeight: '900',
        color: '#000',
        letterSpacing: -1,
    },
});
