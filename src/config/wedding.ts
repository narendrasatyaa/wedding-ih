export const WEDDING = {
  siteTitle: 'Hari Raya Istimewa - Istiwa & Hanggar',
  siteDescription:
    'Undangan Akad Nikah Istiwa Ahlul Kafi, S.Tr.Gz. & Hanggar Cahyo Nugroho, S.Pd. — Jum\'at, 1 Januari 2027 di Kaliloka, Sirampog, Brebes.',

  bride: {
    shortName: 'Istiwa',
    fullName: 'Istiwa Ahlul Kafi, S.Tr.Gz.',
    childOrder: 'anak pertama dari',
    parents: 'Bapak Abdul Kafi & Ibu Murdiyati',
    origin: 'Brebes',
  },

  groom: {
    shortName: 'Hanggar',
    fullName: 'Hanggar Cahyo Nugroho, S.Pd.',
    childOrder: 'anak kedua dari',
    parents: 'Bapak Suhardi & Ibu Sruh Hartinah',
    origin: 'Jogja',
  },

  event: {
    title: 'Akad Nikah Istiwa & Hanggar',
    dayLabel: "Jum'at, 1 Januari 2027M",
    hijriLabel: '23 Rajab 1448H',
    timeLabel: '08.00 WIB — 11.30 WIB',
    // ISO timestamp for countdown & calendar (.ics)
    startIso: '2027-01-01T08:00:00+07:00',
    endIso: '2027-01-01T11:30:00+07:00',
    venueName: 'Rumah Keluarga Bapak Abdul Kafi',
    address: 'Dukuh Manggis, Desa Kaliloka, Kecamatan Sirampog, Kabupaten Brebes',
  },

  media: {
    // Video lokal di public/wedding-video.mp4 (kosongkan jika ingin pakai videoEmbedUrl)
    videoUrl: '/wedding-video.mp4',

    // Opsional: URL embed video eksternal (contoh YouTube: https://www.youtube.com/embed/VIDEO_ID)
    videoEmbedUrl: '',

    // URL src dari iframe Google Maps
    mapsEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3958.204876141865!2d109.04517197499948!3d-7.217456192788293!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zN8KwMTMnMDIuOCJTIDEwOcKwMDInNTEuOSJF!5e0!3m2!1sid!2sid!4v1797601657159!5m2!1sid!2sid',

    // Link langsung tombol "Buka di Google Maps" sesuai titik koordinat pin
    mapsDirectUrl: 'https://www.google.com/maps/search/?api=1&query=-7.2174562,109.0477469',

    // File audio latar di public/audio/bgm.mp3
    bgmUrl: '/audio/bgm.mp3',
  },

  whatsappTemplate: (guestName: string, inviteUrl: string) =>
    [
      `Assalamu'alaikum warahmatullahi wabarakatuh.`,
      ``,
      `Yth. *${guestName}*,`,
      ``,
      `Dengan memohon rahmat dan ridha Allah Ta'ala, kami mengundang Saudara/i dan Sahabat untuk menghadiri Akad Nikah kami:`,
      ``,
      `*Istiwa Ahlul Kafi, S.Tr.Gz.* & *Hanggar Cahyo Nugroho, S.Pd.*`,
      `Hari/Tanggal: Jum'at, 1 Januari 2027 (23 Rajab 1448H)`,
      `Waktu: 08.00 WIB — selesai`,
      `Tempat: Rumah Keluarga Bapak Abdul Kafi, Dukuh Manggis, Desa Kaliloka, Kec. Sirampog, Kab. Brebes`,
      ``,
      `Undangan digital & konfirmasi kehadiran:`,
      inviteUrl,
      ``,
      `Merupakan suatu kebahagiaan bagi kami apabila Saudara/i berkenan hadir dan memberikan doa restu.`,
      ``,
      `Wassalamu'alaikum warahmatullahi wabarakatuh.`,
    ].join('\n'),
} as const;
