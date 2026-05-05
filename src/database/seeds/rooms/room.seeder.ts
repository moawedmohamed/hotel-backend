/* eslint-disable prettier/prettier */
import { Room } from "src/modules/rooms/rooms.entity";
import { DataSource } from "typeorm";
import { Seeder } from "typeorm-extension";
import { roomsSeed } from "./room.data";

export default class RoomsSeeder implements Seeder {
    public async run(dataSource: DataSource): Promise<any> {
        console.log('🌱 Starting Rooms Seeding...');
        const roomRepo = dataSource.getRepository(Room);
        // await dataSource.getRepository(Reservation).clear();
        // await dataSource.getRepository(Room).clear();

        const rooms = roomRepo.create(roomsSeed)
        await roomRepo.save(rooms);
        console.log('✅ Rooms Seeded Successfully');

    }
} 