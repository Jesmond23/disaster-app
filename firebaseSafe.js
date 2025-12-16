// // firebaseSafe.js
// import {
//   doc,
//   setDoc,
//   getDoc,
//   getDocs,
//   collection,
//   addDoc
// } from "firebase/firestore";

// /**
//  * Lazy-load firebase.js inside every call
//  * to guarantee firebase.js initializes before firestore/auth.
//  */
// const firebaseSafe = {
//   async set(path, data) {
//     const { db } = require("./firebase");
//     const ref = doc(db, path);
//     return setDoc(ref, data, { merge: true });
//   },

//   async get(path) {
//     const { db } = require("./firebase");
//     const ref = doc(db, path);
//     const snap = await getDoc(ref);
//     return snap.exists() ? snap.data() : null;
//   },

//   async add(path, data) {
//     const { db } = require("./firebase");
//     const col = collection(db, path);
//     return addDoc(col, data);
//   },

//   async getCollection(path) {
//     const { db } = require("./firebase");
//     const col = collection(db, path);
//     const snap = await getDocs(col);
//     return snap.docs.map(d => ({ id: d.id, ...d.data() }));
//   }
// };

// export default firebaseSafe;


// firebaseSafe.js

import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  addDoc,
} from 'firebase/firestore';

/**
 * firebaseSafe wraps Firestore operations and lazily loads your
 * firebase instance. This guarantees that firebase.js initializes
 * before any Firestore calls are made, avoiding circular‑import issues.
 */
const firebaseSafe = {
  /**
   * Create or update a document at the given path.
   * Merges existing fields unless you override them.
   *
   * @param {string} path Firestore document path (e.g. "users/uid/profile")
   * @param {Object} data Data to write to the document
   */
  async set(path, data) {
    const { db } = require('./firebase');
    const ref = doc(db, path);
    return setDoc(ref, data, { merge: true });
  },

  /**
   * Read a document. Returns null if it doesn't exist.
   *
   * @param {string} path Firestore document path
   */
  async get(path) {
    const { db } = require('./firebase');
    const ref = doc(db, path);
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data() : null;
  },

  /**
   * Add a new document with a generated ID to a collection.
   *
   * @param {string} path Firestore collection path (e.g. "users/uid/posts")
   * @param {Object} data Data to write to the new document
   */
  async add(path, data) {
    const { db } = require('./firebase');
    const col = collection(db, path);
    return addDoc(col, data);
  },

  /**
   * Read all documents in a collection. Returns an array of objects,
   * each with an id property and the document’s data.
   *
   * @param {string} path Firestore collection path
   */
  async getCollection(path) {
    const { db } = require('./firebase');
    const col = collection(db, path);
    const snap = await getDocs(col);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  },
};

export default firebaseSafe;
