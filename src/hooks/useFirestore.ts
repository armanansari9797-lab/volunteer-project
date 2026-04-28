import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  onSnapshot, 
  QueryConstraint,
  DocumentData,
  collectionGroup
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';

export function useCollection<T = DocumentData>(
  path: string, 
  constraints: QueryConstraint[] = [],
  isGroup = false
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setLoading(true);
    const colRef = isGroup ? collectionGroup(db, path) : collection(db, path);
    const q = query(colRef, ...constraints);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: T[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as T));
      setData(items);
      setLoading(false);
    }, (err) => {
      setError(err);
      setLoading(false);
      handleFirestoreError(err, OperationType.LIST, path);
    });

    return unsubscribe;
  }, [path, JSON.stringify(constraints), isGroup]);

  return { data, loading, error };
}
