# storagedb.js

### Download
[Latest](//jc3213.github.io/storagedb.js/storagedb.js)

### HTML
```HTML
<script src="https://jc3213.github.io/storagedb.js/storagedb.js"></script>
```

### TamperMonkey
```javascript
// @require https://jc3213.github.io/storagedb.js/storagedb.js
```

## Method
- [open](#open)
    - Async: Promise
- [close](#close)
    - Async: Promise
- [set](#set)
    - Async: Promise
- [has](#has)
- [get](#get)
- [delete](#delete)
    - Async: Promise
- [entries](#entries)
- [keys](#keys)
- [values](#values)
- [forEach](#foreach)
- [clear](#clear)
    - Async: Promise
- [destroy](#destroy)
    - Async: Promise

### open
```javascript
await StorageDB.open();
```

### close
```javascript
await StorageDB.close();
```

### set
```javascript
await StorageDB.set(key, value);
```
- key
    - `string` or `number`
- value
    - `string`, `number`, `object`, `array`, or `blob`

### has
```javascript
let result = StorageDB.has(key);
```
- result
    - `boolean`

### get
```javascript
let value = StorageDB.get(key);
```

### delete
```javascript
await StorageDB.delete(key);
```

### entries
```javascript
let entries = StorageDB.entires();
```
- entries
    - `array` of **{ key, value }**

### keys
```javascript
let keys = StorageDB.keys();
```
- keys
    - `array` of **key**

### values
```javascript
let values = StorageDB.values();
```
- values
    - `array` of **value**

### forEach
```javascript
StorageDB.forEach(
    callback: function
);
```
- callback
    - `function`
    - ( item: { key, value } ) => void

### clear
```javascript
await StorageDB.clear();
```


## Code Sample
```javascript
await StorageDB.open();
console.log(await StorageDB.set('aaa', 'bbb')); // { key: 'aaa', value: 'bbb' };
console.log(await StorageDB.set('ccc', 'ddd')); // { key: 'ccc', value: 'ddd' };
console.log(StorageDB.has('bbb')); // false;
console.log(StorageDB.keys()); // ['aaa', 'ccc'];
console.log(await StorageDB.set('aaa', 'eee')); // { key: 'aaa', value: 'eee' };
console.log(StorageDB.entries()); // [ { key: 'aaa', value: 'eee' }, { key: 'ccc', value: 'ddd' } ];
console.log(await StorageDB.delete('aaa')); // true;
console.log(StorageDB.values()); // ['ddd'];
StorageDB.forEach(console.log); // { key: 'ccc', value: 'ddd'}
console.log(await StorageDB.destroy()); // undefined;
console.log(await indexedDB.databases()); // [];
```
