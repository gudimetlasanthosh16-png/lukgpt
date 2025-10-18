// Database module for LukGPT
// Provides both localStorage and IndexedDB solutions

class LukGPTDatabase {
    constructor() {
        this.dbName = 'LukGPTDatabase';
        this.dbVersion = 1;
        this.db = null;
        this.initialized = false;
        this.useLocalStorage = false;
        this.init();
    }

    // Initialize the database
    async init() {
        // Try to use IndexedDB for better storage capabilities
        if ('indexedDB' in window) {
            try {
                await this.initIndexedDB();
                this.initialized = true;
            } catch (error) {
                console.warn('IndexedDB initialization failed, falling back to localStorage', error);
                this.useLocalStorage = true;
                this.initialized = true;
            }
        } else {
            console.warn('IndexedDB not supported, using localStorage');
            this.useLocalStorage = true;
            this.initialized = true;
        }
    }

    // Initialize IndexedDB
    initIndexedDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = (event) => {
                console.error('Database error:', event.target.error);
                reject(event.target.error);
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log('Database initialized successfully');
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Create chat history object store
                if (!db.objectStoreNames.contains('chatHistory')) {
                    const objectStore = db.createObjectStore('chatHistory', { keyPath: 'id', autoIncrement: true });
                    objectStore.createIndex('timestamp', 'timestamp', { unique: false });
                    objectStore.createIndex('sender', 'sender', { unique: false });
                }

                // Create settings object store
                if (!db.objectStoreNames.contains('settings')) {
                    const objectStore = db.createObjectStore('settings', { keyPath: 'key' });
                    objectStore.createIndex('value', 'value', { unique: false });
                }

                console.log('Database structure created');
            };
        });
    }

    // Ensure database is ready before operations
    async ensureReady() {
        // Wait for initialization to complete
        while (!this.initialized) {
            await new Promise(resolve => setTimeout(resolve, 10));
        }
        
        // If using IndexedDB, ensure it's available
        if (!this.useLocalStorage && !this.db) {
            throw new Error('Database not available');
        }
    }

    // Save chat message to database
    async saveMessage(sender, content, timestamp = new Date().toISOString()) {
        try {
            await this.ensureReady();
            if (this.useLocalStorage) {
                return this.saveMessageToLocalStorage(sender, content, timestamp);
            } else {
                return this.saveMessageToIndexedDB(sender, content, timestamp);
            }
        } catch (error) {
            console.warn('Database saveMessage failed, using localStorage fallback:', error);
            return this.saveMessageToLocalStorage(sender, content, timestamp);
        }
    }

    // Save message to localStorage
    saveMessageToLocalStorage(sender, content, timestamp) {
        try {
            const chatHistory = this.getChatHistoryFromLocalStorage();
            const newMessage = {
                id: Date.now(),
                sender,
                content,
                timestamp
            };
            chatHistory.push(newMessage);
            localStorage.setItem('lukgpt_chat_history', JSON.stringify(chatHistory));
            return newMessage.id;
        } catch (error) {
            console.error('Error saving message to localStorage:', error);
            return null;
        }
    }

    // Save message to IndexedDB
    saveMessageToIndexedDB(sender, content, timestamp) {
        // Check if database is available
        if (!this.db) {
            return this.saveMessageToLocalStorage(sender, content, timestamp);
        }
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['chatHistory'], 'readwrite');
            const objectStore = transaction.objectStore('chatHistory');

            const message = {
                sender,
                content,
                timestamp
            };

            const request = objectStore.add(message);

            request.onsuccess = (event) => {
                console.log('Message saved successfully');
                resolve(event.target.result);
            };

            request.onerror = (event) => {
                console.error('Error saving message:', event.target.error);
                // Fallback to localStorage
                resolve(this.saveMessageToLocalStorage(sender, content, timestamp));
            };
        });
    }

    // Get chat history from database
    async getChatHistory() {
        try {
            await this.ensureReady();
            if (this.useLocalStorage) {
                return this.getChatHistoryFromLocalStorage();
            } else {
                return this.getChatHistoryFromIndexedDB();
            }
        } catch (error) {
            console.warn('Database getChatHistory failed, using localStorage fallback:', error);
            return this.getChatHistoryFromLocalStorage();
        }
    }

    // Get chat history from localStorage
    getChatHistoryFromLocalStorage() {
        try {
            const chatHistory = localStorage.getItem('lukgpt_chat_history');
            return chatHistory ? JSON.parse(chatHistory) : [];
        } catch (error) {
            console.error('Error retrieving chat history from localStorage:', error);
            return [];
        }
    }

    // Get chat history from IndexedDB
    getChatHistoryFromIndexedDB() {
        // Check if database is available
        if (!this.db) {
            return this.getChatHistoryFromLocalStorage();
        }
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['chatHistory'], 'readonly');
            const objectStore = transaction.objectStore('chatHistory');
            const request = objectStore.getAll();

            request.onsuccess = (event) => {
                resolve(event.target.result);
            };

            request.onerror = (event) => {
                console.error('Error retrieving chat history:', event.target.error);
                // Fallback to localStorage
                resolve(this.getChatHistoryFromLocalStorage());
            };
        });
    }

    // Clear chat history
    async clearChatHistory() {
        try {
            await this.ensureReady();
            if (this.useLocalStorage) {
                return this.clearChatHistoryFromLocalStorage();
            } else {
                return this.clearChatHistoryFromIndexedDB();
            }
        } catch (error) {
            console.warn('Database clearChatHistory failed, using localStorage fallback:', error);
            return this.clearChatHistoryFromLocalStorage();
        }
    }

    // Clear chat history from localStorage
    clearChatHistoryFromLocalStorage() {
        try {
            localStorage.removeItem('lukgpt_chat_history');
            return true;
        } catch (error) {
            console.error('Error clearing chat history from localStorage:', error);
            return false;
        }
    }

    // Clear chat history from IndexedDB
    clearChatHistoryFromIndexedDB() {
        // Check if database is available
        if (!this.db) {
            return this.clearChatHistoryFromLocalStorage();
        }
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['chatHistory'], 'readwrite');
            const objectStore = transaction.objectStore('chatHistory');
            const request = objectStore.clear();

            request.onsuccess = () => {
                console.log('Chat history cleared successfully');
                resolve(true);
            };

            request.onerror = (event) => {
                console.error('Error clearing chat history:', event.target.error);
                // Fallback to localStorage
                resolve(this.clearChatHistoryFromLocalStorage());
            };
        });
    }

    // Save setting to database
    async saveSetting(key, value) {
        try {
            await this.ensureReady();
            if (this.useLocalStorage) {
                return this.saveSettingToLocalStorage(key, value);
            } else {
                return this.saveSettingToIndexedDB(key, value);
            }
        } catch (error) {
            console.warn('Database saveSetting failed, using localStorage fallback:', error);
            return this.saveSettingToLocalStorage(key, value);
        }
    }

    // Save setting to localStorage
    saveSettingToLocalStorage(key, value) {
        try {
            const settings = this.getSettingsFromLocalStorage();
            settings[key] = value;
            localStorage.setItem('lukgpt_settings', JSON.stringify(settings));
            return true;
        } catch (error) {
            console.error('Error saving setting to localStorage:', error);
            return false;
        }
    }

    // Save setting to IndexedDB
    saveSettingToIndexedDB(key, value) {
        // Check if database is available
        if (!this.db) {
            return this.saveSettingToLocalStorage(key, value);
        }
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['settings'], 'readwrite');
            const objectStore = transaction.objectStore('settings');

            const setting = {
                key,
                value
            };

            const request = objectStore.put(setting);

            request.onsuccess = () => {
                console.log('Setting saved successfully');
                resolve(true);
            };

            request.onerror = (event) => {
                console.error('Error saving setting:', event.target.error);
                // Fallback to localStorage
                resolve(this.saveSettingToLocalStorage(key, value));
            };
        });
    }

    // Get setting from database
    async getSetting(key) {
        try {
            await this.ensureReady();
            if (this.useLocalStorage) {
                return this.getSettingFromLocalStorage(key);
            } else {
                return this.getSettingFromIndexedDB(key);
            }
        } catch (error) {
            console.warn('Database getSetting failed, using localStorage fallback:', error);
            return this.getSettingFromLocalStorage(key);
        }
    }

    // Get setting from localStorage
    getSettingFromLocalStorage(key) {
        try {
            const settings = this.getSettingsFromLocalStorage();
            return settings[key] || null;
        } catch (error) {
            console.error('Error retrieving setting from localStorage:', error);
            return null;
        }
    }

    // Get setting from IndexedDB
    getSettingFromIndexedDB(key) {
        // Check if database is available
        if (!this.db) {
            return this.getSettingFromLocalStorage(key);
        }
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['settings'], 'readonly');
            const objectStore = transaction.objectStore('settings');
            const request = objectStore.get(key);

            request.onsuccess = (event) => {
                resolve(event.target.result ? event.target.result.value : null);
            };

            request.onerror = (event) => {
                console.error('Error retrieving setting:', event.target.error);
                // Fallback to localStorage
                resolve(this.getSettingFromLocalStorage(key));
            };
        });
    }

    // Get all settings from localStorage
    getSettingsFromLocalStorage() {
        try {
            const settings = localStorage.getItem('lukgpt_settings');
            return settings ? JSON.parse(settings) : {};
        } catch (error) {
            console.error('Error retrieving settings from localStorage:', error);
            return {};
        }
    }

    // Export chat history
    async exportChatHistory() {
        const chatHistory = await this.getChatHistory();
        let exportData = 'LukGPT Chat History\n\n';
        
        chatHistory.forEach(message => {
            const sender = message.sender === 'user' ? 'You' : 'LukGPT';
            exportData += `[${new Date(message.timestamp).toLocaleString()}] ${sender}: ${message.content}\n\n`;
        });
        
        return exportData;
    }
}

// Create and export database instance
const lukgptDB = new LukGPTDatabase();

// Make it globally available
window.lukgptDB = lukgptDB;