const StorageDB = (() => {
    let storage = new Map();
    let db;

    function transaction(callback) {
        return new Promise((resolve, reject) => {
            let tx = db.transaction('storage', 'readwrite');
            let store = tx.objectStore('storage');
            let request;

            try {
                request = callback(store);
            } catch (error) {
                tx.abort();
                reject(error);
                return;
            }

            let result;

            if (request) {
                request.onsuccess = () => {
                    result = request.result;
                };
            }

            tx.oncomplete = () => resolve(result);

            tx.onerror = tx.onabort = () => {
                if (request && request.error) {
                    reject(request.error)
                } else {
                    reject(tx.error);
                }
            };
        });
    }

    return {
        open() {
            return new Promise((resolve, reject) => {
                let request = indexedDB.open('__StorageDB__', 1);

                request.onupgradeneeded = () => {
                    request.result.createObjectStore('storage', { keyPath: 'key' });
                };

                request.onerror = () => {
                    reject(request.error);
                };

                request.onsuccess = async () => {
                    db = request.result;

                    db.onversionchange = () => {
                        db.close();
                    };

                    let entries = await transaction((store) => {
                        return store.getAll();
                    });

                    for (let i = 0, l = entries.length; i < l; i++) {
                        let entry = entries[i];
                        storage.set(entry.key, entry.value);
                    }

                    resolve(db);
                };
            });
        },

        close() {
            return new Promise((resolve, reject) => {
                let request = indexedDB.deleteDatabase('__StorageDB__');

                request.onsuccess = () => {
                    storage.clear();
                    resolve(true);
                };

                request.onerror = () => {
                    reject(request.error);
                }
            });
        },

        has(key) {
            return storage.has(key);
        },

        async set(key, value) {
            await transaction((store) => {
                store.put({ key, value });
            });

            storage.set(key, value);

            return { key, value };
        },

        get(key) {
            return storage.get(key);
        },

        async delete(key) {
            await transaction((store) => {
                store.delete(key);
            });

            storage.delete(key);

            return true;
        },

        entries() {
            return Array.from(storage);
        },

        keys() {
            return Array.from(storage.keys());
        },

        values() {
            return Array.from(storage.values());
        },

        forEach(callback) {
            storage.forEach((value, key) => {
                callback(key, value, storage);
            });
        },

        async clear() {
            await transaction((store) => {
                store.clear();
            });

            storage.clear();

            return true;
        }
    };
})();
