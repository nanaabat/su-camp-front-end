function camper(id, name, age, gender, education, hobbies, house) {
  return {
    _id: id,
    name: `[SAMPLE] ${name}`,
    age,
    gender,
    education,
    hobbies,
    house,
    sample: true
  }
}

export const DEMO_ADMIN = Object.freeze({
  username: 'camp-admin',
  password: 'lodge-demo'
})

export function sampleState() {
  return {
    houses: [
      {
        _id: 'h_baobab',
        name: '[SAMPLE] Baobab Lodge',
        gender: ['f', 'female'],
        max_capacity: 8,
        sample: true
      },
      {
        _id: 'h_cedar',
        name: '[SAMPLE] Cedar Hall',
        gender: ['m', 'male'],
        max_capacity: 10,
        sample: true
      },
      {
        _id: 'h_mango',
        name: '[SAMPLE] Mango Cabin',
        gender: ['f', 'female'],
        max_capacity: 6,
        sample: true
      },
      {
        _id: 'h_river',
        name: '[SAMPLE] River Dorm',
        gender: ['m', 'male'],
        max_capacity: 12,
        sample: true
      },
      {
        _id: 'h_palm',
        name: '[SAMPLE] Palm Annex',
        gender: ['f', 'female'],
        max_capacity: 4,
        sample: true
      }
    ],
    attendees: [
      camper('u_akosua', 'Akosua Mensah', 12, 'f', 'up', ['choir', 'drawing'], 'h_baobab'),
      camper('u_abena', 'Abena Owusu', 11, 'f', 'up', ['reading'], 'h_baobab'),
      camper('u_efua', 'Efua Boateng', 13, 'f', 'jhs', ['athletics', 'choir'], 'h_baobab'),
      camper('u_adwoa', 'Adwoa Darko', 10, 'f', 'lp', ['drawing'], 'h_baobab'),
      camper('u_yaa', 'Yaa Asante', 12, 'f', 'up', ['cooking'], 'h_baobab'),
      camper('u_maame', 'Maame Serwaa', 13, 'f', 'jhs', ['debate'], 'h_baobab'),
      camper('u_kwame', 'Kwame Mensah', 12, 'm', 'up', ['football'], 'h_cedar'),
      camper('u_kojo', 'Kojo Appiah', 11, 'm', 'up', ['football', 'drawing'], 'h_cedar'),
      camper('u_yaw', 'Yaw Boateng', 13, 'm', 'jhs', ['athletics'], 'h_cedar'),
      camper('u_kofi', 'Kofi Asare', 10, 'm', 'lp', ['reading'], 'h_cedar'),
      camper('u_kwesi', 'Kwesi Owusu', 12, 'm', 'up', ['choir'], 'h_cedar'),
      camper('u_fiifi', 'Fiifi Annan', 13, 'm', 'jhs', ['football'], 'h_cedar'),
      camper('u_ebo', 'Ebo Quaye', 11, 'm', 'up', ['cooking'], 'h_cedar'),
      camper('u_ama', 'Ama Serwaa', 15, 'f', 'shs', ['debate', 'choir'], 'h_mango'),
      camper('u_akua', 'Akua Frimpong', 16, 'f', 'shs', ['reading'], 'h_mango'),
      camper('u_abla', 'Abla Doe', 14, 'f', 'jhs', ['athletics'], 'h_mango'),
      camper('u_esi_c', 'Esi Coleman', 17, 'f', 'shs', ['cooking', 'debate'], 'h_mango'),
      camper('u_araba', 'Araba Mills', 15, 'f', 'shs', ['drawing'], 'h_mango'),
      camper('u_kukua', 'Kukua Grant', 16, 'f', 'shs', ['choir'], 'h_mango'),
      camper('u_kwabena', 'Kwabena Osei', 16, 'm', 'shs', ['football', 'debate'], 'h_river'),
      camper('u_kweku', 'Kweku Mensah', 15, 'm', 'shs', ['athletics'], 'h_river'),
      camper('u_papa', 'Papa Yaw', 17, 'm', 'shs', ['reading'], 'h_river'),
      camper('u_nii', 'Nii Aryee', 14, 'm', 'jhs', ['football'], 'h_river'),
      camper('u_adjoa', 'Adjoa Tetteh', 19, 'f', 'coll', ['debate', 'reading'], 'h_palm')
    ]
  }
}
