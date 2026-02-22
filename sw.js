// Service Worker - Handles offline support, caching, and background sync
const CACHE_NAME = 'loneliness-companion-v1.0.0';
const STATIC_CACHE_NAME = 'loneliness-companion-static-v1.0.0';
const DYNAMIC_CACHE_NAME = 'loneliness-companion-dynamic-v1.0.0';

// Files to cache for offline functionality
const STATIC_FILES = [
    '/',
    '/index.html',
    '/manifest.json',
    '/css/styles.css',
    '/js/app.js',
    '/js/storage.js',
    '/js/notifications.js',
    '/js/ui.js',
    'https://unpkg.com/dexie@latest/dist/dexie.js'
];

// Install event - Cache static files
self.addEventListener('install', (event) => {
    console.log('Service Worker: Installing...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE_NAME)
            .then((cache) => {
                console.log('Service Worker: Caching static files');
                return cache.addAll(STATIC_FILES);
            })
            .then(() => {
                console.log('Service Worker: Static files cached successfully');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('Service Worker: Failed to cache static files:', error);
            })
    );
});

// Activate event - Clean up old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activating...');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== STATIC_CACHE_NAME && 
                            cacheName !== DYNAMIC_CACHE_NAME && 
                            cacheName !== CACHE_NAME) {
                            console.log('Service Worker: Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('Service Worker: Activation complete');
                return self.clients.claim();
            })
            .catch((error) => {
                console.error('Service Worker: Activation failed:', error);
            })
    );
});

// Fetch event - Handle network requests
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Skip external requests (except Dexie CDN)
    if (url.origin !== location.origin && !url.href.includes('unpkg.com/dexie')) {
        return;
    }
    
    event.respondWith(
        caches.match(request)
            .then((cachedResponse) => {
                // Return cached version if available
                if (cachedResponse) {
                    // For HTML files, try network first to get fresh content
                    if (request.destination === 'document') {
                        fetchAndCache(request)
                            .then((networkResponse) => {
                                // Update cache in background
                                caches.open(DYNAMIC_CACHE_NAME)
                                    .then((cache) => cache.put(request, networkResponse.clone()))
                                    .catch(() => {}); // Ignore cache errors
                            })
                            .catch(() => {}); // Ignore network errors
                    }
                    return cachedResponse;
                }
                
                // Try network
                return fetchAndCache(request);
            })
            .catch(() => {
                // Offline fallback
                if (request.destination === 'document') {
                    return caches.match('/index.html');
                }
                
                // Return offline page for other requests if available
                return new Response('Offline - No cached version available', {
                    status: 503,
                    statusText: 'Service Unavailable'
                });
            })
    );
});

// Helper function to fetch and cache
function fetchAndCache(request) {
    return fetch(request)
        .then((networkResponse) => {
            // Don't cache non-successful responses
            if (!networkResponse || networkResponse.status !== 200) {
                return networkResponse;
            }
            
            // Cache successful responses
            const responseClone = networkResponse.clone();
            caches.open(DYNAMIC_CACHE_NAME)
                .then((cache) => {
                    cache.put(request, responseClone);
                })
                .catch(() => {}); // Ignore cache errors
            
            return networkResponse;
        });
}

// Background sync event
self.addEventListener('sync', (event) => {
    console.log('Service Worker: Background sync triggered:', event.tag);
    
    if (event.tag === 'background-sync') {
        event.waitUntil(doBackgroundSync());
    }
});

// Background sync function
async function doBackgroundSync() {
    try {
        console.log('Service Worker: Performing background sync...');
        
        // Get all clients
        const clients = await self.clients.matchAll();
        
        // Notify all clients about the sync
        clients.forEach(client => {
            client.postMessage({
                type: 'SYNC_COMPLETE',
                data: { timestamp: Date.now() }
            });
        });
        
        console.log('Service Worker: Background sync completed');
    } catch (error) {
        console.error('Service Worker: Background sync failed:', error);
    }
}

// Push event - Handle push notifications
self.addEventListener('push', (event) => {
    console.log('Service Worker: Push received');
    
    if (!event.data) {
        return;
    }
    
    const data = event.data.json();
    const options = {
        body: data.body,
        icon: '/icons/icon-192x192.png',
        badge: '/icons/badge-72x72.png',
        vibrate: [200, 100, 200],
        tag: 'loneliness-companion',
        renotify: true,
        requireInteraction: false,
        actions: data.actions || [],
        data: data.data || {}
    };
    
    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
    console.log('Service Worker: Notification clicked');
    
    const { notification, action } = event;
    const data = notification.data || {};
    
    notification.close();
    
    // Handle notification actions
    if (action) {
        handleNotificationAction(action, data);
    }
    
    // Focus or open the app
    event.waitUntil(
        clients.matchAll({ type: 'window' })
            .then((clientList) => {
                // Focus existing window if available
                for (const client of clientList) {
                    if (client.url === self.location.origin && 'focus' in client) {
                        return client.focus();
                    }
                }
                
                // Open new window
                if (clients.openWindow) {
                    return clients.openWindow(data.url || '/');
                }
            })
    );
});

// Handle notification actions
function handleNotificationAction(action, data) {
    console.log('Service Worker: Handling notification action:', action);
    
    // Get all clients and send message
    clients.matchAll().then((clientList) => {
        clientList.forEach((client) => {
            client.postMessage({
                type: 'NOTIFICATION_CLICK',
                data: {
                    action: action,
                    data: data
                }
            });
        });
    });
}

// Message event - Handle messages from clients
self.addEventListener('message', (event) => {
    const { type, data } = event.data;
    
    switch (type) {
        case 'SKIP_WAITING':
            self.skipWaiting();
            break;
            
        case 'GET_VERSION':
            event.ports[0].postMessage({ version: CACHE_NAME });
            break;
            
        case 'CLEAR_CACHE':
            clearAllCaches()
                .then(() => {
                    event.ports[0].postMessage({ success: true });
                })
                .catch((error) => {
                    event.ports[0].postMessage({ success: false, error: error.message });
                });
            break;
            
        default:
            console.log('Service Worker: Unknown message type:', type);
    }
});

// Clear all caches
async function clearAllCaches() {
    try {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map(cacheName => caches.delete(cacheName)));
        console.log('Service Worker: All caches cleared');
    } catch (error) {
        console.error('Service Worker: Failed to clear caches:', error);
        throw error;
    }
}

// Periodic background sync (if supported)
self.addEventListener('periodicsync', (event) => {
    console.log('Service Worker: Periodic sync triggered:', event.tag);
    
    if (event.tag === 'daily-check') {
        event.waitUntil(doDailyCheck());
    }
});

// Daily background check
async function doDailyCheck() {
    try {
        console.log('Service Worker: Performing daily check...');
        
        // This would typically check for updates, send notifications, etc.
        // For now, we'll just log the check
        console.log('Service Worker: Daily check completed');
    } catch (error) {
        console.error('Service Worker: Daily check failed:', error);
    }
}

// Handle install prompt for PWA
self.addEventListener('beforeinstallprompt', (event) => {
    console.log('Service Worker: Install prompt detected');
    // The install prompt is handled in the main app
});

// Handle app installation
self.addEventListener('appinstalled', (event) => {
    console.log('Service Worker: App installed successfully');
    
    // Notify clients
    clients.matchAll().then((clientList) => {
        clientList.forEach((client) => {
            client.postMessage({
                type: 'APP_INSTALLED',
                data: { timestamp: Date.now() }
            });
        });
    });
});

// Error handling
self.addEventListener('error', (event) => {
    console.error('Service Worker: Error:', event.error);
});

self.addEventListener('unhandledrejection', (event) => {
    console.error('Service Worker: Unhandled promise rejection:', event.reason);
});

// Cache cleanup on storage quota exceeded
self.addEventListener('quotaexceeded', (event) => {
    console.log('Service Worker: Storage quota exceeded, cleaning up old caches');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                // Delete oldest dynamic cache
                const dynamicCaches = cacheNames.filter(name => name.includes('dynamic'));
                if (dynamicCaches.length > 0) {
                    return caches.delete(dynamicCaches[0]);
                }
            })
    );
});

// Network status monitoring
self.addEventListener('online', () => {
    console.log('Service Worker: Client is online');
    
    // Trigger background sync when coming online
    if ('sync' in self.registration) {
        self.registration.sync.register('background-sync');
    }
});

self.addEventListener('offline', () => {
    console.log('Service Worker: Client is offline');
});

// Performance monitoring
self.addEventListener('fetch', (event) => {
    const start = performance.now();
    
    event.waitUntil(
        fetch(event.request)
            .then((response) => {
                const duration = performance.now() - start;
                
                // Log slow requests
                if (duration > 3000) {
                    console.warn(`Service Worker: Slow request detected: ${event.request.url} (${duration.toFixed(2)}ms)`);
                }
                
                return response;
            })
            .catch((error) => {
                const duration = performance.now() - start;
                console.error(`Service Worker: Request failed after ${duration.toFixed(2)}ms:`, error);
            })
    );
});

console.log('Service Worker: Loaded successfully');
