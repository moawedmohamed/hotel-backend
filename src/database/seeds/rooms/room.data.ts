/* eslint-disable prettier/prettier */
import { CreateRoomDto } from "src/modules/rooms/dtos/create-room.dto";
import { RoomType } from "src/utils/enums";



export const roomsSeed: CreateRoomDto[] = [
    {
        title: 'Deluxe Sea View Room',
        price: '120',
        capacity: 2,
        roomNumber: 101,
        hotelId: 1,
        type: RoomType.DOUBLE,
        description: 'A beautiful room with a stunning sea view, perfect for couples.',
        images: [
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777497834/%D0%98%D0%9D%D0%A2%D0%95%D0%A0%D0%AC%D0%95%D0%A0_%D0%A1%D0%9F%D0%90%D0%9B%D0%AC%D0%9D%D0%98_lsp54a.jpg',
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777502130/Modern_Minimalist_Bedroom_Home_Decor_Styling_Ideas_for_Peaceful_Spaces_sjjbae.jpg',
        ],
    },
    {

        title: 'Family Suite',
        price: "70",
        capacity: 4,
        roomNumber: 202,
        hotelId: 1,
        type: RoomType.SUITE,
        description: 'Spacious suite suitable for families.',
        images: [
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777497834/%D0%A1%D0%BF%D0%B0%D0%BB%D1%8C%D0%BD%D1%8F_sruhd5.jpg',
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777502130/Simple_Modern_Bedroom_Inspiration_Clean_Cozy_Minimalist_Decor_c1nvqc.jpg',
        ],
    },
    {

        title: 'Standard Room',
        price: '80',
        capacity: 2,
        roomNumber: 103,
        hotelId: 1,
        type: RoomType.SUITE,
        description: 'Affordable and comfortable room.',
        images: [
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777502129/Minimalist_Serenity__A_Modern_Bedroom_Retreat_bsr4zr.jpg',
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777497833/Home_decor_Home_interior_design_Interior_decor_design_Interior_mood_design_qqbyhc.jpg',
        ],
    },
    {

        title: 'Luxury King Room',
        price: '120',
        capacity: 2,
        roomNumber: 404,
        hotelId: 1,
        type: RoomType.DOUBLE,
        description: 'Premium room with king-size bed.',
        images: [
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777497833/Home_decor_Home_interior_design_Interior_decor_design_Interior_mood_design_qqbyhc.jpg',
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777502128/Minimalist_Bedroom_Design_with_Neutral_Tone_ze8eb2.jpg',
        ],
    },
    {

        title: 'Single Budget Room',
        price: '60',
        capacity: 1,
        roomNumber: 105,
        hotelId: 1,
        type: RoomType.SINGLE,
        description: 'Simple and cheap room for solo travelers.',
        images: [
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777497833/Minimalist_Japandi_Bedroom_Retreat_with_Art_Earthy_Tones_bec7jt.jpg',
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777502128/Bedroom_Aesthetic_2026__Beige_Modern_Bedroom_With_Monochrome_Layers_And_Soft_Forms_ucpma8.jpg'
        ],
    },
    {

        title: 'Twin Room',
        price: '120',
        capacity: 2,
        roomNumber: 106,
        hotelId: 1,
        type: RoomType.DOUBLE,
        description: 'Room with two separate beds.',
        images: [
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777497831/download_cvutvq.jpg',
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777502128/download_1_iul9ms.jpg',
        ],
    },
    {

        title: 'Executive Suite',
        price: '90',
        capacity: 3,
        roomNumber: 701,
        hotelId: 1,
        type: RoomType.SUITE,
        description: 'High-end suite for business travelers.',
        images: [
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777497831/download_4_ztt7vb.jpg',
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777502128/download_nha9l0.jpg',
        ],
    },
    {

        title: 'Garden View Room',
        price: '70',
        capacity: 2,
        roomNumber: 108,
        hotelId: 1,
        type: RoomType.DOUBLE,
        description: 'Relaxing room overlooking the garden.',
        images: [
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777497831/download_4_ztt7vb.jpg',
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777502128/download_6_atpesp.jpg'
        ],
    },
    {

        title: 'Penthouse Suite',
        price: '500',
        capacity: 5,
        roomNumber: 901,
        hotelId: 1,
        type: RoomType.SUITE,
        description: 'Top floor luxury suite with amazing view.',
        images: [
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777502127/Minimalist_Bedroom_Ideas_Calm_Modern_Luxurious_Bedroom_Inspiration_idwupy.jpg',
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777497831/download_1_lb8scw.jpg',
        ],
    },
    {

        title: 'Economy Room',
        price: '400',
        capacity: 2,
        roomNumber: 110,
        hotelId: 1,
        type: RoomType.SINGLE,
        description: 'Basic room with essential facilities.',
        images: [
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777497831/download_5_v7cosk.jpg',
            'https://res.cloudinary.com/duhgmfaem/image/upload/q_auto/f_auto/v1777497834/%D0%98%D0%9D%D0%A2%D0%95%D0%A0%D0%AC%D0%95%D0%A0_%D0%A1%D0%9F%D0%90%D0%9B%D0%AC%D0%9D%D0%98_lsp54a.jpg'
        ],
    },
];