// The people of D4N 2026 Learning Session 1C. The order of the speakers follows the session
// graphic. `role` and `org` are the two short lines under the name. `bio` is a list of
// paragraphs, shown in the window that "Read bio" opens (text of "Speakers Profile.docx").
// `photo` is a file in public/speakers/. `focus` and `zoom` bring the face to the same size
// in the round crop (optional: the defaults are the top of the photo, no zoom).
// `team: true` marks a Nutrition Fellowship team member: the page lists the speakers
// first, then the team.
export const speakers = [
    {
        name: 'Dr. Gyambo Sithey',
        role: 'Director',
        org: 'Bhutan Health Trust Fund',
        photo: '/speakers/gyambo-sithey.jpg',
        // The photo shows the whole person. Zoom in on the face.
        focus: '50% 22%',
        zoom: 1.9,
        bio: [
            'Dr. Gyambo Sithey is the Director of the Bhutan Health Trust Fund and Founder of The Centre for Research Initiatives in Bhutan. With over 15 years of experience in food and nutrition, health policy, resource mobilization, and program management, he previously served as Bhutan’s National Nutrition Program Manager and held roles with WHO SEARO and the World Bank. He has also consulted for organizations including Save the Children and Health Equity Matters on food and nutrition security, childcare policy, and program evaluation. Dr. Sithey holds a PhD in Public Health from the University of Sydney, an MPA from the University of Canberra, and an MSc in Nutrition for Development from Mahidol University, with peer-reviewed publications on non-communicable diseases, nutrition, and Gross National Happiness.',
        ],
    },
    {
        name: 'Dr. Monika Wijeratne',
        role: 'Director, Nutrition Department',
        org: 'Ministry of Health, Sri Lanka',
        photo: '/speakers/monika-wijeratne.jpg',
        bio: [
            'Dr. Monika Wijeratne is a Public Health Expert, currently serves as the Director Nutrition at the Ministry of Health, Sri Lanka. In this position, she oversees the development of National Nutrition policies and guidelines while guiding and coordinating nutrition related programs across the country, coordinating the health and non-health stakeholders including Development partners. She has previously worked as a Public Health Specialist in Maternal and Child care, Epidemiology and Planning under the Ministry of Health. She has previously held several key leadership roles, including serving as the Deputy Director of the National Eye Hospital and the Director of Quarantine at the Ministry of Health. Thus, Dr. Monika has played an administrative as well as technical role for the development of health sector in the country during her working period of 25 years in Health Service.',
        ],
    },
    {
        name: 'Mr. Deepak Jha',
        role: 'Senior Public Health Officer, Nutrition Section',
        org: 'Ministry of Health and Food Safety, Nepal',
        photo: '/speakers/deepak-jha.jpg',
        bio: [
            'Deepak Jha is a senior public health and nutrition professional with more than 12 years of experience in national programme implementation, nutrition systems strengthening, and coordinating large-scale household and health-facility surveys in Nepal. He serves as Senior Public Health Officer in the Nutrition Section of the Family Welfare Division, Department of Health Services, Ministry of Health and Food Safety, where he leads and coordinates national nutrition programmes.',
            'He has contributed to key policies and guidelines, including the Nepal Every Newborn Action Plan (2016) and national guidelines for CB-IMNCI, FB-IMNCI, IMAM, and the Free Newborn Care Program. He also led the planning, real-time monitoring, and analysis of the National Nutrition Screening Programme, which reached more than 1.06 million children across all 753 municipalities using KoboToolbox-based digital data collection and a real-time monitoring dashboard. His work involves close collaboration with government agencies and development partners, including UNICEF, WHO, the US Government, and Helen Keller Intl.',
        ],
    },
    {
        name: 'Dr. Sanam Soomro',
        role: 'Nutrition Fellow, Nutrition Fellowship',
        org: 'Aga Khan University, Pakistan',
        photo: '/speakers/sanam-soomro.jpg',
        // A tall photo with the face high up. Center the circle on the face.
        focus: '50% 30%',
        zoom: 1,
        bio: [
            'Dr. Sanam Iram Soomro is a Senior Instructor in the Department of Community Health Sciences at the Aga Khan University in Karachi, Pakistan. She is a food and nutrition scientist whose work centers on food composition data. Her PhD at the University of Sindh developed a revised and new Food Composition Table for Pakistan using the FAO/INFOODS approach. She later completed a TÜBİTAK postdoctoral fellowship at Selçuk University in Türkiye, focusing on bioactive compounds and nanodelivery systems.',
            'At AKU, she has led dietary assessment and nutrient data work for large maternal, child and adolescent nutrition studies funded by the Gates Foundation and Wellcome Leap. She has also worked with FAO on Bangladesh\'s food composition table and on harmonizing dietary data for FAO/WHO GIFT. She represented Pakistan\'s nutrient dataset at the International Food Composition Data Conference (IFCD) 2025.',
            'Alongside her research, Dr. Soomro develops natural products from plant-based bioactive compounds. She is currently developing a natural product to support breast milk production in mothers.',
        ],
    },
    {
        name: 'Prof. Malay Kanti Mridha',
        role: 'Deputy Dean',
        org: 'James P Grant School of Public Health, BRAC University, Bangladesh',
        photo: '/speakers/malay-kanti-mridha.jpg',
        zoom: 1.2,
        bio: [
            'Dr. Malay Kanti Mridha is a Professor of the BRAC James P Grant School of Public Health of BRAC University, Dhaka, Bangladesh. He is an internationally recognized scientist and leader in public health, non-communicable diseases, and nutrition. He has a unique combination of expertise in medicine, public health, epidemiology, non-communicable diseases, public health nutrition, public health studies and programs, training, teaching, academic supervision. He is also leading a research center of excellence for non-communicable diseases and nutrition. With co-authors, he published more than 134 original research articles and research reports.',
            'As the founding Director of the research center of excellence for non-communicable diseases and nutrition of BRAC University, he is currently in charge of implementing a comprehensive research agenda to control and prevent non-communicable diseases and malnutrition in Bangladesh and the global South.',
        ],
    },
    {
        name: 'Dr. Purnima Menon',
        role: 'Director for Strategy & Partnerships',
        org: 'IFPRI',
        photo: '/speakers/purnima-menon.jpg',
        bio: [
            'Dr. Purnima Menon is Director for Strategy & Partnerships at IFPRI. Dr. Menon works closely with IFPRI’s Director General and IFPRI’s research unit directors to manage IFPRI’s global research strategy.',
            'Dr. Menon has extensive research experience in evaluating large-scale programs in nutrition, health systems, agriculture, gender, technology, and food systems for better nutrition. She has published extensively in high-impact journals across disciplines and has co-authored and/or advised major global reports on nutrition and health. Her contributions to the field are reflected in over 200 peer-reviewed publications. Notably, she has played a pivotal role in agenda-setting academic collaborations, including the Lancet Series on Nutrition, Countdown to 2030, the Global Nutrition Report, and more.',
        ],
    },
    {
        name: 'Mr. Rajon Shrestha',
        role: 'Nutrition Fellow, Nutrition Fellowship',
        org: 'MMIHS, Nepal',
        photo: '/speakers/rajon-shrestha.jpg',
        focus: '49% 27%',
        zoom: 1.9,
        bio: [
            'Rajon Shrestha is a Public Health student at the Manmohan Memorial Institute of Health Sciences (MMIHS), Nepal and serves as a Program Officer for the Nutrition Fellowship. In this role, he coordinates with fellows, students, and partner institutions while managing fellowship communications and collaborative initiatives. His work in nutrition focuses on facilitating data camps and capacity-building sessions, conducting data analysis, contributing to regional pulse survey.',
        ],
    },
    {
        name: 'Dr. Renuka Jayatissa',
        role: 'Vice Chancellor and Head, Faculty of Food and Nutrition',
        org: 'International Institute of Health Sciences, Sri Lanka',
        team: true,
        photo: '/speakers/renuka-jayatissa.jpg',
        bio: [
            'Dr. Renuka Jayatissa MBBS, M.Sc, MD, FPGIM, FCCP, has worked as a Specialist in Public Health and Nutrition for over 25 years. She obtained her nutrition training in the UK and worked as a Consultant Medical Nutritionist and Head of the Department of Nutrition, Medical Research Institute, in the Ministry of Health for 20 years, and as a Nutrition Specialist in UNICEF for 5 years. Currently she is the Vice Chancellor and Head of the Faculty of Food and Nutrition at the International Institute of Health Sciences, and the South Asia Regional Coordinator of the Iodine Global Network. She is the current President of the Association of SAARC Foods in Sri Lanka. She was President of the Sri Lanka Medical Nutrition Association for 8 years, and is a Past President of the Nutrition Society. She pioneered the MD in Clinical Nutrition degree in Sri Lanka.',
            'Her research interests are child and adult malnutrition, micronutrients, food security and clinical nutrition. She has published widely and is an editor and reviewer for numerous journals.',
        ],
    },
    {
        name: 'Dr. Sumali Fernando',
        role: 'Senior Lecturer and Head of the Department of Food Science and Technology',
        org: 'University of Ruhuna, Sri Lanka',
        team: true,
        photo: '/speakers/sumali-fernando.jpg',
        bio: [
            'Dr. Sumali Fernando is a Senior Lecturer and Head of the Department of Food Science and Technology Faculty of Agriculture, University of Ruhuna, Sri Lanka. She holds a PhD in Food Science and Nutrition from the University of Leeds, United Kingdom. Her academic and research interests include food science, nutrition, functional food product development, food quality and safety, and sustainable food systems. She is actively involved in undergraduate and postgraduate teaching, research supervision, curriculum development, and industry-oriented training. She also contributes to capacity-building initiatives that bridge academic research and practical applications in food and nutrition. Dr. Fernando is committed to promoting multidisciplinary collaboration and strengthening the competencies of future professionals to support improved nutrition outcomes.',
        ],
    },
    {
        name: 'Ms. Syeda Mahsina Akter',
        role: 'Assistant Scientist',
        org: 'BRAC University, Bangladesh',
        team: true,
        photo: '/speakers/mahsina-akter.jpg',
        focus: '50% 42%',
        zoom: 1.15,
        bio: [
            'Mahsina Syeda Akter, MSc, MSc, PhD is a public health nutrition professional with an academic background in food and nutrition. Currently she is an Assistant Scientist with the Centre for Non-Communicable Diseases and Nutrition (CNCDN), the James P Grant School of Public Health, BRAC University, Bangladesh. She actively contributes to the SANFN Bangladesh country leadership team, supporting the network\'s activities in Bangladesh and beyond and promoting collaboration and capacity building among students and early-career nutrition professionals.',
            'At CNCDN, she is contributing to research and education through mentorship and training in research grant writing, research implementation, and scientific publishing. She actively builds international and global partnerships to advance collaborative research and education, and to connect students and early-career researchers with wider professional networks.',
        ],
    },
    {
        name: 'Ms. Sushila Shrestha',
        role: 'Nutrition Fellow',
        org: 'Tribhuvan University, Nepal',
        team: true,
        photo: '/speakers/sushila-shrestha.jpg',
        focus: '50% 35%',
        zoom: 1,
        bio: [
            'Sushila Shrestha is an MPhil/PhD student at Tribhuvan University, with a background in Public Health and an advanced degree in Home Science (Food and Nutrition). She brings over eight years of experience in public health, nutrition, program management, and health systems strengthening, having worked with government agencies and organizations including Save the Children, UNAIDS, and Research Triangle Institute (RTI). Her areas of expertise include program planning and implementation, maternal and child nutrition, and community systems strengthening. She is currently serving as a Nutrition Fellow with Global Nutrition Fellowship where she coordinates the Vitality, Independence, Thriving and Active Living (VITAL) Healthy Ageing Project, which focuses on promoting nutrition, health, strength, mobility, and independence for healthier ageing.',
        ],
    },
    {
        name: 'Ms. Alifa Afroze',
        role: 'Founder',
        org: 'Nutra-Win Care, Bangladesh',
        team: true,
        photo: '/speakers/alifa-afroze.jpg',
        focus: '40% 30%',
        zoom: 1.05,
        bio: [
            'Alifa Afroze is the Founder of Nutra-Win Care and a public health and nutrition specialist with over 12 years of experience in Bangladesh. She has worked with UNICEF Bangladesh, government ministries, and humanitarian partners, including during the Rohingya crisis. She specializes in nutrition, child protection, policy development, and community resilience. Through Nutra-Win Care and her healthy-aging platform, Boyoser Khutinati, she promotes holistic elderly well-being, nutrition care, and professional caregiving while creating skilled employment opportunities for women and youth.',
        ],
    },
    {
        name: 'Ms. Namrata Shakya',
        role: 'Nutrition Fellow',
        org: 'Nutrition Fellowship',
        team: true,
        photo: '/speakers/namrata-shakya.jpg',
        // A tall portrait. Center the circle on the face.
        focus: '47% 30%',
        zoom: 1.75,
        bio: [
            'Namrata Shakya holds a Bachelor’s degree in Food Technology and is pursuing a Master’s in Food and Nutrition at the Central Department of Home Science, Tribhuvan University, Nepal, and also works as a nutrition fellow at the Nutrition Fellowship. Her work bridges food product development and applied nutrition. Alongside her academic and analytical work, she is an entrepreneur producing nutritious traditional Newari food that brings cultural heritage and nutritional value into convenient modern formats.',
        ],
    },
    {
        name: 'Ms. Tisrat Ferdous',
        role: 'Student Fellow, Nutrition Fellowship',
        org: 'Primeasia University, Bangladesh',
        team: true,
        photo: '/speakers/tisrat-ferdous.jpg',
        // A tall photo of the whole person. Zoom in on the face.
        focus: '57% 43%',
        zoom: 3,
        bio: [
            'Tisrat Ferdous is an undergraduate student of Public Health Nutrition at Primeasia University, Bangladesh, with a keen interest in global nutrition, public health research, and youth engagement. As a Student Fellow of the Nutrition Fellowship, she contributes to collaborative initiatives, student engagement, and the Global Pulse Survey, focusing on data analysis, amplifying student voices, and advocating for stronger nutrition education and professional development.',
        ],
    },
    {
        name: 'Mr. Sadikur Rahman',
        role: 'Student Fellow, Nutrition Fellowship',
        org: 'National University, Bangladesh',
        team: true,
        photo: '/speakers/sadikur-rahman.jpg',
        focus: '50% 30%',
        zoom: 1.1,
        bio: [
            'Sadikur Rahman is a Nutrition and Food Science student at National University, Bangladesh, and was the Best Campus Ambassador of Nutrition Summit Bangladesh. A member of Bangladesh Scouts, he is passionate about nutrition, public health, and food safety. At Delivering for Nutrition in South Asia 2026 (D4N2026), he represents Bangladesh through the Global Pulse Survey on nutrition students in Bangladesh.',
        ],
    },
];
