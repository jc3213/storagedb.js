const StorageDB = (() => {
    let storage = new Map();
    let db = null;

    function transaction(callback) {
        return new Promise((resolve, reject) => {
            let transaction = db.transaction('storage', 'readwrite');
            let store = transaction.objectStore('storage');
            let request = callback(store);

            transaction.oncomplete = () => {
                if (Array.isArray(request)) {
                    let result = [];

                    for (let i = 0, l = request.length; i < l; i++) {
                        result[i] = request[i].result;
                    }

                    resolve(result);
                } else {
                    resolve(request.result);
                }
            };

            transaction.onerror = transaction.onabort = () => {
                if (Array.isArray(request)) {
                    reject(request[0].error);
                } else if (request) {
                    reject(request.error)
                } else {
                    reject(transaction.error);
                }
            };
        });
    }

    return {
        open() {
            return new Promise((resolve, reject) => {
                let request = indexedDB.open('__StorageDB__', 1);

                request.onupgradeneeded = () => {
                    request.result.createObjectStore('storage');
                };

                request.onerror = () => {
                    reject(request.error);
                };

                request.onsuccess = async () => {
                    db = request.result;

                    db.onversionchange = () => {
                        db.close();
                    };

                    let init = await transaction((store) => {
                        return [
                            store.getAllKeys(),
                            store.getAll()
                        ];
                    });

                    let keys = init[0];
                    let values = init[1];

                    for (let i = 0, l = keys.length; i < l; i++) {
                        storage.set(keys[i], values[i]);
                    }

                    resolve(db);
                };
            });
        },

        close() {
            return new Promise((resolve, reject) => {
                if (db) {
                    db.close();
                    db = null;
                }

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
                return store.put(value, key);
            });

            storage.set(key, value);

            return { key, value };
        },

        get(key) {
            return storage.get(key);
        },

        async delete(key) {
            await transaction((store) => {
                return store.delete(key);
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
            for (let entries of storage) {
                callback({ key: entries[0], value: entries[1] });
            }
        },

        async clear() {
            await transaction((store) => {
                return store.clear();
            });

            storage.clear();

            return true;
        }
    };
})();
