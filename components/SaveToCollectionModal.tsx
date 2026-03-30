import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useSaved } from '@/context/SavedContext';
import { WishlistItem, wishlistService } from '@/services/wishlistService';
import { Image } from 'expo-image';
import { Plus, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

interface SaveToCollectionModalProps {
    isVisible: boolean;
    onClose: () => void;
    hotelId: string | number;
}

export default function SaveToCollectionModal({ isVisible, onClose, hotelId }: SaveToCollectionModalProps) {
    const { token } = useAuth();
    const { addSavedId } = useSaved();
    const [collections, setCollections] = useState<WishlistItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isCreatingNew, setIsCreatingNew] = useState(false);
    const [newListName, setNewListName] = useState('');

    useEffect(() => {
        if (isVisible) {
            fetchCollections();
        }
    }, [isVisible]);

    const fetchCollections = async () => {
        try {
            setIsLoading(true);
            const response = await wishlistService.getWishlists(token);
            if (response.status === 'success') {
                setCollections(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch collections:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSelect = async (collectionId: string | number) => {
        try {
            const response = await wishlistService.addHotelToWishlist(collectionId, hotelId, token);
            if (response.status === 'success' || response.id) {
                addSavedId(hotelId); // Update global state immediately
                Alert.alert('Success', 'Property saved to your list!');
                onClose();
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to save property');
        }
    };

    const handleCreateAndSelect = async () => {
        if (newListName.trim()) {
            try {
                const createResponse = await wishlistService.createWishlist(newListName.trim(), token);
                const newListId = createResponse.data?.id || createResponse.id;

                if (newListId) {
                    await handleSelect(newListId);
                    setNewListName('');
                    setIsCreatingNew(false);
                }
            } catch (error: any) {
                Alert.alert('Error', error.message || 'Failed to create list');
            }
        }
    };

    return (
        <Modal
            visible={isVisible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.container}
                >
                    <View style={styles.header}>
                        <Text style={styles.title}>Save to List</Text>
                        <TouchableOpacity onPress={onClose}>
                            <X size={24} color="#000" />
                        </TouchableOpacity>
                    </View>

                    {isLoading ? (
                        <View style={{ padding: 40, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={Colors.primary} />
                        </View>
                    ) : isCreatingNew ? (
                        <View style={styles.createSection}>
                            <Text style={styles.inputLabel}>List Name</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter List Name"
                                placeholderTextColor="#94A3B8"
                                value={newListName}
                                onChangeText={setNewListName}
                                autoFocus
                            />
                            <TouchableOpacity
                                style={[styles.btn, !newListName.trim() && styles.btnDisabled]}
                                onPress={handleCreateAndSelect}
                                disabled={!newListName.trim()}
                            >
                                <Text style={styles.btnText}>Create List</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsCreatingNew(false)}>
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
                            <TouchableOpacity style={styles.newItem} onPress={() => setIsCreatingNew(true)}>
                                <View style={[styles.thumbnail, styles.plusThumbnail]}>
                                    <Plus size={24} color={Colors.primary} />
                                </View>
                                <Text style={styles.newItemText}>Create New List</Text>
                            </TouchableOpacity>

                            {collections.length > 0 ? (
                                collections.map((col) => (
                                    <TouchableOpacity
                                        key={col.id}
                                        style={styles.listItem}
                                        onPress={() => handleSelect(col.id)}
                                    >
                                        <Image
                                            source={{ uri: col.thumbnail || 'https://via.placeholder.com/150' }}
                                            style={styles.thumbnail}
                                        />
                                        <View style={styles.colInfo}>
                                            <Text style={styles.colName}>{col.name}</Text>
                                            <Text style={styles.colSub}>{col.count_label}</Text>
                                        </View>
                                    </TouchableOpacity>
                                ))
                            ) : (
                                <Text style={styles.emptyText}>No lists found. Create one above!</Text>
                            )}
                        </ScrollView>
                    )}
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    container: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 24,
        maxHeight: '80%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0D1B34',
    },
    list: {
        paddingBottom: 40,
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    thumbnail: {
        width: 60,
        height: 60,
        borderRadius: 12,
        backgroundColor: '#F8FAFC',
    },
    plusThumbnail: {
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: Colors.primary,
    },
    colInfo: {
        marginLeft: 16,
        flex: 1,
    },
    colName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0D1B34',
    },
    colSub: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 2,
    },
    newItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        marginBottom: 10,
    },
    newItemText: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.primary,
        marginLeft: 16,
    },
    createSection: {
        paddingBottom: 40,
    },
    input: {
        height: 60,
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        paddingHorizontal: 20,
        fontSize: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    btn: {
        height: 60,
        backgroundColor: Colors.primary,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    btnDisabled: {
        opacity: 0.6,
    },
    btnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    cancelBtn: {
        marginTop: 15,
        alignItems: 'center',
    },
    cancelText: {
        color: '#64748B',
        fontSize: 16,
        fontWeight: '500',
    },
    inputLabel: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
        marginBottom: 8,
        marginLeft: 4,
    },
    emptyText: {
        fontSize: 14,
        color: '#94A3B8',
        textAlign: 'center',
        marginTop: 20,
    },
});
