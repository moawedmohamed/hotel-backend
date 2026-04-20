/* eslint-disable prettier/prettier */
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { CURRENT_TIMESTAMP } from 'src/utils/constants';
import { UserEnum } from 'src/utils/enums';
import { Exclude } from 'class-transformer';

/**
 * User entity representing a user in the database
 * @property id - Unique identifier
 * @property username - User's display name (optional)
 * @property email - User's unique email address
 * @property password - Hashed password
 * @property userType - Role type (ADMIN or USER)
 * @property isAccountVerified - Whether account is verified
 * @property createdAt - Account creation timestamp
 * @property updatedAt - Last update timestamp
 * @property products - Products created by this user
 * @property reviews - Reviews written by this user
 */
@Entity({ name: 'users' })
export class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'varchar', length: 150, nullable: true })
    username!: string;

    @Column({ type: 'varchar', length: 150, unique: true })
    email!: string;
    @Column()
    @Exclude()
    password!: string;

    @Column({ type: 'enum', enum: UserEnum, default: UserEnum.USER })
    userType!: string;

    @Column({ type: 'varchar', nullable: true })
    pendingEmail!: string | null;

    @Column({ type: 'varchar', nullable: true })
    emailChangeToken!: string | null;

    @Column({ type: 'timestamp', nullable: true })
    emailChangeExpires!: Date | null;

    @Column({ type: 'varchar', nullable: true })
    emailVerificationToken!: string | null;


    @Column({ type: 'varchar', nullable: true })
    passwordResetToken!: string | null;

    @Column({ type: 'timestamp', nullable: true })
    passwordResetExpires!: Date | null;

    @Column({ type: 'timestamp', nullable: true })
    emailVerificationExpires!: Date | null;
    @Column({ nullable: true })
    refreshToken!: string;
    @Column({ type: 'boolean', default: false })
    isAccountVerified!: boolean;
    @Column({ type: "text", nullable: true, default: null })
    profileImage!: string | null;
    @Column({ type: 'timestamp', default: () => CURRENT_TIMESTAMP as string })
    createdAt!: Date;

    @Column({
        type: 'timestamp',
        default: () => CURRENT_TIMESTAMP as string,
        onUpdate: CURRENT_TIMESTAMP as string,
    })
    updatedAt!: Date;


}