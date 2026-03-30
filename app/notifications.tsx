import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Notification, notificationService } from '@/services/notificationService';
import { useRouter } from 'expo-router';
import { ArrowLeft, Bell, BellOff, CheckCircle, Clock, Star } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function NotificationsScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            setIsLoading(true);
            const response = await notificationService.getNotifications(token);
            if (response.status === 'success') {
                setNotifications(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    const handlePress = async (notification: Notification) => {
        if (!notification.is_read) {
            // Optimistic update
            setNotifications(prev => prev.map(n =>
                n.id === notification.id ? { ...n, is_read: true } : n
            ));
            try {
                await notificationService.markAsRead(notification.id, token);
            } catch (error) {
                console.error('Failed to mark as read:', error);
            }
        }

        // Navigate based on action_type
        if (notification.data?.action_type === 'booking_detail' && notification.data.booking_id) {
            router.push(`/booking-details/${notification.data.booking_id}` as any);
        }
    };

    const getIcon = (type: string) => {
        const lowerType = (type || '').toLowerCase();
        if (lowerType.includes('booking') || lowerType.includes('reminder')) {
            return <Clock size={20} color="#6B7280" />;
        }
        if (lowerType.includes('offer')) {
            return <Star size={20} color="#F59E0B" />;
        }
        if (lowerType.includes('check')) {
            return <CheckCircle size={20} color="#10B981" />;
        }
        return <Bell size={20} color="#3B82F6" />;
    };

    const onRefresh = () => {
        setIsRefreshing(true);
        fetchNotifications();
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                    <ArrowLeft size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notifications</Text>
                <TouchableOpacity style={styles.headerBtn}>
                    <Bell size={20} color="#000" />
                </TouchableOpacity>
            </View>

            {isLoading && !isRefreshing ? (
                <View style={styles.loader}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                    refreshControl={
                        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
                    }
                >
                    {notifications.length > 0 ? (
                        notifications.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                style={[styles.notificationCard, !item.is_read && styles.unreadCard]}
                                activeOpacity={0.7}
                                onPress={() => handlePress(item)}
                            >
                                <View style={styles.iconWrapper}>
                                    {getIcon(item.type)}
                                </View>
                                <View style={styles.cardInfo}>
                                    <View style={styles.cardHeader}>
                                        <Text style={styles.cardTitle}>{item.title}</Text>
                                        {!item.is_read && <View style={styles.unreadDot} />}
                                    </View>
                                    <Text style={styles.cardMessage}>{item.description || item.message || ''}</Text>
                                    <Text style={styles.cardTime}>{item.created_at}</Text>
                                </View>
                            </TouchableOpacity>
                        ))
                    ) : (
                        <View style={styles.emptyContainer}>
                            <View style={styles.emptyIconWrapper}>
                                <BellOff size={48} color="#94A3B8" />
                            </View>
                            <Text style={styles.emptyTitle}>All caught up!</Text>
                            <Text style={styles.emptyText}>You don't have any new notifications at the moment.</Text>
                        </View>
                    )}
                </ScrollView>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F2',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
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
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: 24,
        paddingTop: 10,
    },
    notificationCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 10,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    unreadCard: {
        borderColor: Colors.primary + '20',
        backgroundColor: Colors.primary + '05',
    },
    iconWrapper: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#F8FAFC',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    cardInfo: {
        flex: 1,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0D1B34',
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.primary,
    },
    cardMessage: {
        fontSize: 14,
        color: '#64748B',
        lineHeight: 20,
        marginBottom: 8,
    },
    cardTime: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
        paddingHorizontal: 40,
    },
    emptyIconWrapper: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 10,
    },
    emptyText: {
        fontSize: 15,
        color: '#94A3B8',
        textAlign: 'center',
        lineHeight: 22,
    },
});
