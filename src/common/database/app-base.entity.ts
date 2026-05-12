import {
    CreateDateColumn,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';

export abstract class AppBaseEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @CreateDateColumn({ precision: 6 })
    createdAt!: Date;

    @UpdateDateColumn({ precision: 6 })
    updatedAt!: Date;
}
