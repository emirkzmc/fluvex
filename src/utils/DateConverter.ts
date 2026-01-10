import { Timestamp } from 'firebase/firestore';

export class DateConverter {
    static toFirestore(date: Date): Timestamp {
        return Timestamp.fromDate(date);
    }

    static fromFirestore(timestamp: Timestamp): Date {
        return timestamp.toDate();
    }

    static now(): Timestamp {
        return Timestamp.now();
    }
    static toDate(value: Timestamp | Date | undefined): Date {
        if (!value) {
            return new Date();
        }

        if (value instanceof Date) {
            return value;
        }

        if (value instanceof Timestamp) {
            return value.toDate();
        }

        return new Date();
    }
}
