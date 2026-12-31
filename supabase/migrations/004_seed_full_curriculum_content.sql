-- ÖGRENGO Migration 004: Idempotent Full Pre-A1, A1 & A2 Curriculum Content Seed
-- Mirrors src/data/curriculum.ts so learner progress & SRS sync match slugs 1:1.
-- Safe to run multiple times; never deletes existing data.

-- 1. Ensure Pre-A1 starter course exists
INSERT INTO public.courses (language_level_id, slug, title_en, title_tr, description_en, description_tr, is_published)
SELECT ll.id, 'english-pre-a1-core', 'English Pre-A1 Starter Track', 'İngilizce Pre-A1 Başlangıç Programı', 'First sounds, greetings, and core everyday words.', 'İlk sesler, selamlaşma ve temel günlük kelimeler.', TRUE
FROM public.language_levels ll JOIN public.languages l ON l.id = ll.language_id
WHERE l.code = 'en' AND ll.cefr_code = 'Pre-A1'
ON CONFLICT (slug) DO NOTHING;

-- 2. Units (15)
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_pre_1', 1, 'First Sounds & Words', 'İlk Sesler ve Kelimeler', 'Recognize basic greeting words, everyday objects, and simple pronunciation.', 'Temel selamlaşma ifadelerini, günlük nesneleri ve basit telaffuzları tanı.', TRUE FROM public.courses c WHERE c.slug = 'english-pre-a1-core' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a1_1', 1, 'Alphabet and Sounds', 'Alfabe ve Sesler', 'Spell names clearly and distinguish English vowel sounds.', 'İsimleri net kodla ve İngilizce ünlü seslerini ayırt et.', TRUE FROM public.courses c WHERE c.slug = 'english-a1-core' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a1_2', 2, 'Greetings', 'Selamlaşma', 'Greet people politely at different times of day and say goodbye.', 'Günün farklı saatlerinde kibarca selamlaş ve vedalaş.', TRUE FROM public.courses c WHERE c.slug = 'english-a1-core' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a1_3', 3, 'Introducing Yourself', 'Kendini Tanıtma', 'Share your name, country, and role using the verb "to be".', '"to be" fiiliyle adını, ülkeni ve mesleğini/rolünü söyle.', TRUE FROM public.courses c WHERE c.slug = 'english-a1-core' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a1_4', 4, 'Numbers and Time', 'Sayılar ve Saat', 'Tell exact times, days of the week, and basic schedules.', 'Saatleri, haftanın günlerini ve basit programları söyle.', TRUE FROM public.courses c WHERE c.slug = 'english-a1-core' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a1_5', 5, 'Family', 'Aile', 'Talk about family members using possessive adjectives (my, your, her, his).', 'İyelik sıfatlarıyla (my, your, her, his) aile üyelerinden bahset.', TRUE FROM public.courses c WHERE c.slug = 'english-a1-core' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a1_6', 6, 'Daily Routine', 'Günlük Rutin', 'Describe habits using Present Simple tense.', 'Geniş zaman (Present Simple) ile günlük alışkanlıklarını anlat.', TRUE FROM public.courses c WHERE c.slug = 'english-a1-core' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a1_7', 7, 'Food and Drinks', 'Yiyecek ve İçecekler', 'Order food and drinks politely using "I would like".', '"I would like" kalıbıyla kibarca yiyecek ve içecek sipariş et.', TRUE FROM public.courses c WHERE c.slug = 'english-a1-core' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a1_8', 8, 'Home and Objects', 'Ev ve Eşyalar', 'Describe rooms and object locations with there is / there are.', 'There is / there are ile odaları ve eşyaların yerlerini tarif et.', TRUE FROM public.courses c WHERE c.slug = 'english-a1-core' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a1_9', 9, 'Places', 'Şehirde Yerler', 'Name important places around a neighborhood and say where they are.', 'Bir mahalledeki önemli yerleri adlandır ve konumlarını söyle.', TRUE FROM public.courses c WHERE c.slug = 'english-a1-core' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a1_10', 10, 'Shopping', 'Alışveriş', 'Ask about prices and pay politely in shops.', 'Mağazalarda fiyat sor ve kibarca ödeme yap.', TRUE FROM public.courses c WHERE c.slug = 'english-a1-core' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a1_11', 11, 'Directions', 'Yol Tarifi', 'Give and follow clear street directions.', 'Net sokak tarifi ver ve verilen tarifi takip et.', TRUE FROM public.courses c WHERE c.slug = 'english-a1-core' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a1_12', 12, 'Everyday Conversations', 'Günlük Sohbetler', 'Combine greetings, polite requests, and small talk naturally.', 'Selamlaşma, rica ve günlük sohbet kalıplarını doğal biçimde birleştir.', TRUE FROM public.courses c WHERE c.slug = 'english-a1-core' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a2_1', 1, 'Travel Plans & Bookings', 'Seyahat Planları ve Rezervasyon', 'Preview travel bookings, tickets, and hotel reservations in A2 English.', 'A2 seviyesinde bilet alma ve otel rezervasyonu ifadelerini keşfet.', TRUE FROM public.courses c WHERE c.slug = 'english-a2-preview' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.units (course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published) SELECT c.id, 'u_a2_2', 2, 'Plans & Preferences', 'Gelecek Planlar ve Tercihler', 'Talk about future plans with "going to" and compare everyday options.', '"going to" ile gelecek planlarından bahset ve seçenekleri karşılaştır.', TRUE FROM public.courses c WHERE c.slug = 'english-a2-preview' ON CONFLICT (slug) DO NOTHING;

-- 3. Vocabulary (37)
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_pre_1' LIMIT 1), 'v_hello', 'Hello', 'Merhaba', '/həˈloʊ/', 'interjection', 'Hello! I am Ali.', 'Merhaba! Ben Ali.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_pre_1' LIMIT 1), 'v_book', 'Book', 'Kitap', '/bʊk/', 'noun', 'This is my English book.', 'Bu benim İngilizce kitabım.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_pre_1' LIMIT 1), 'v_water', 'Water', 'Su', '/ˈwɔːtər/', 'noun', 'I drink water every morning.', 'Her sabah su içerim.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_7' LIMIT 1), 'v_apple', 'Apple', 'Elma', '/ˈæpəl/', 'noun', 'This is an apple.', 'Bu bir elma.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_1' LIMIT 1), 'v_letter', 'Letter', 'Harf', '/ˈletər/', 'noun', 'A is the first letter.', 'A ilk harftir.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_1' LIMIT 1), 'v_sound', 'Sound', 'Ses', '/saʊnd/', 'noun', 'Listen to the short vowel sound.', 'Kısa ünlü sesini dinle.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_1' LIMIT 1), 'v_spell', 'Spell', 'Hecelemek / Kodlamak', '/spel/', 'verb', 'How do you spell your name?', 'Adını nasıl kodlarsın?', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_2' LIMIT 1), 'v_morning', 'Good morning', 'Günaydın', '/ɡʊd ˈmɔːrnɪŋ/', 'phrase', 'Good morning, teacher!', 'Günaydın öğretmenim!', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_2' LIMIT 1), 'v_goodbye', 'Goodbye', 'Hoşça kal', '/ˌɡʊdˈbaɪ/', 'interjection', 'Goodbye, see you tomorrow.', 'Hoşça kal, yarın görüşürüz.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_2' LIMIT 1), 'v_please', 'Please', 'Lütfen', '/pliːz/', 'adverb', 'Sit down, please.', 'Lütfen oturun.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_2' LIMIT 1), 'v_thanks', 'Thank you', 'Teşekkür ederim', '/θæŋk juː/', 'phrase', 'Thank you for your help.', 'Yardımın için teşekkür ederim.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_3' LIMIT 1), 'v_name', 'Name', 'İsim', '/neɪm/', 'noun', 'My name is Deniz.', 'Benim adım Deniz.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_3' LIMIT 1), 'v_country', 'Country', 'Ülke', '/ˈkʌntri/', 'noun', 'Which country are you from?', 'Hangi ülkedensin?', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_3' LIMIT 1), 'v_student', 'Student', 'Öğrenci', '/ˈstuːdənt/', 'noun', 'She is a university student.', 'O bir üniversite öğrencisi.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_4' LIMIT 1), 'v_oclock', 'O''clock', 'Saat tam ...', '/əˈklɒk/', 'adverb', 'It is eight o''clock.', 'Saat sekiz.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_4' LIMIT 1), 'v_today', 'Today', 'Bugün', '/təˈdeɪ/', 'noun', 'Today is Monday.', 'Bugün Pazartesi.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_4' LIMIT 1), 'v_minute', 'Minute', 'Dakika', '/ˈmɪnɪt/', 'noun', 'Please wait five minutes.', 'Lütfen beş dakika bekle.', 2, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_5' LIMIT 1), 'v_mother', 'Mother', 'Anne', '/ˈmʌðər/', 'noun', 'My mother likes tea.', 'Annem çay sever.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_5' LIMIT 1), 'v_brother', 'Brother', 'Erkek kardeş', '/ˈbrʌðər/', 'noun', 'I have one older brother.', 'Bir ağabeyim var.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_5' LIMIT 1), 'v_family', 'Family', 'Aile', '/ˈfæməli/', 'noun', 'We live near our family.', 'Ailemize yakın yaşıyoruz.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_6' LIMIT 1), 'v_wakeup', 'Wake up', 'Uyanmak', '/weɪk ʌp/', 'phrasal verb', 'I wake up at seven.', 'Saat yedide uyanırım.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_6' LIMIT 1), 'v_breakfast', 'Breakfast', 'Kahvaltı', '/ˈbrekfəst/', 'noun', 'I eat eggs for breakfast.', 'Kahvaltıda yumurta yerim.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_6' LIMIT 1), 'v_study', 'Study', 'Ders çalışmak', '/ˈstʌdi/', 'verb', 'I study English every evening.', 'Her akşam İngilizce çalışırım.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_7' LIMIT 1), 'v_bread', 'Bread', 'Ekmek', '/bred/', 'noun', 'Fresh bread is on the table.', 'Taze ekmek masanın üstünde.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_7' LIMIT 1), 'v_tea', 'Tea', 'Çay', '/tiː/', 'noun', 'Would you like some tea?', 'Biraz çay ister misin?', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_8' LIMIT 1), 'v_kitchen', 'Kitchen', 'Mutfak', '/ˈkɪtʃən/', 'noun', 'The cups are in the kitchen.', 'Fincanlar mutfakta.', 2, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_8' LIMIT 1), 'v_chair', 'Chair', 'Sandalye', '/tʃer/', 'noun', 'There is a chair by the desk.', 'Masanın yanında bir sandalye var.', 1, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_9' LIMIT 1), 'v_library', 'Library', 'Kütüphane', '/ˈlaɪbreri/', 'noun', 'I read quietly in the library.', 'Kütüphanede sessizce okurum.', 2, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_9' LIMIT 1), 'v_station', 'Station', 'İstasyon', '/ˈsteɪʃən/', 'noun', 'The train station is near the park.', 'Tren istasyonu parkın yanında.', 2, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_10' LIMIT 1), 'v_price', 'Price', 'Fiyat', '/praɪs/', 'noun', 'What is the price of this shirt?', 'Bu gömleğin fiyatı nedir?', 2, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_10' LIMIT 1), 'v_card', 'Credit card', 'Kredi kartı', '/ˈkredɪt kɑːrd/', 'noun', 'Can I pay by credit card?', 'Kredi kartıyla ödeyebilir miyim?', 2, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_11' LIMIT 1), 'v_straight', 'Go straight', 'Düz git', '/ɡoʊ streɪt/', 'phrase', 'Go straight for two blocks.', 'İki blok düz git.', 2, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_11' LIMIT 1), 'v_turnleft', 'Turn left', 'Sola dön', '/tɜːrn left/', 'phrase', 'Turn left at the corner.', 'Köşeden sola dön.', 2, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_12' LIMIT 1), 'v_excuseme', 'Excuse me', 'Affedersiniz', '/ɪkˈskjuːz miː/', 'phrase', 'Excuse me, can you repeat that?', 'Affedersiniz, bunu tekrar eder misiniz?', 2, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a1_12' LIMIT 1), 'v_weekend', 'Weekend', 'Hafta sonu', '/ˈwiːkend/', 'noun', 'Have a great weekend!', 'Harika bir hafta sonu dilerim!', 2, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a2_1' LIMIT 1), 'v_ticket', 'Return ticket', 'Gidiş-dönüş bileti', '/rɪˈtɜːrn ˈtɪkɪt/', 'noun', 'I booked a return ticket to Berlin.', 'Berlin’e gidiş-dönüş bilet ayırttım.', 3, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.vocabulary (language_id, unit_id, slug, term, translation_tr, phonetic, part_of_speech, example_en, example_tr, difficulty, is_published) SELECT l.id, (SELECT id FROM public.units WHERE slug = 'u_a2_1' LIMIT 1), 'v_reserve', 'Reservation', 'Rezervasyon', '/ˌrezərˈveɪʃən/', 'noun', 'We have a reservation for seven.', 'Saat yedi için rezervasyonumuz var.', 3, TRUE FROM public.languages l WHERE l.code = 'en' ON CONFLICT (slug) DO NOTHING;

-- 4. Lessons (15)
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_pre_1_1', 1, 'vocabulary', 'Hello & Everyday Words', 'Merhaba ve İlk Kelimeler', 20, 5, TRUE FROM public.units u WHERE u.slug = 'u_pre_1' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a1_1_1', 1, 'listening', 'Spelling & Vowel Sounds', 'Harf Kodlama ve Ünlü Sesler', 20, 4, TRUE FROM public.units u WHERE u.slug = 'u_a1_1' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a1_2_1', 1, 'mixed', 'Polite Hellos', 'Nazik Selamlaşmalar', 20, 4, TRUE FROM public.units u WHERE u.slug = 'u_a1_2' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a1_3_1', 1, 'grammar', 'My Name Is...', 'Benim Adım...', 25, 4, TRUE FROM public.units u WHERE u.slug = 'u_a1_3' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a1_4_1', 1, 'mixed', 'What Time Is It?', 'Saat Kaç?', 20, 3, TRUE FROM public.units u WHERE u.slug = 'u_a1_4' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a1_5_1', 1, 'vocabulary', 'Talking About Family', 'Ailenden Bahsetme', 20, 3, TRUE FROM public.units u WHERE u.slug = 'u_a1_5' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a1_6_1', 1, 'grammar', 'Morning Habits', 'Sabah Alışkanlıkları', 25, 4, TRUE FROM public.units u WHERE u.slug = 'u_a1_6' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a1_7_1', 1, 'speaking', 'At the Cafe', 'Kafede Sipariş', 20, 3, TRUE FROM public.units u WHERE u.slug = 'u_a1_7' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a1_8_1', 1, 'grammar', 'Rooms & Furniture', 'Odalar ve Mobilyalar', 25, 4, TRUE FROM public.units u WHERE u.slug = 'u_a1_8' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a1_9_1', 1, 'vocabulary', 'Around Town', 'Şehir Turu', 25, 4, TRUE FROM public.units u WHERE u.slug = 'u_a1_9' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a1_10_1', 1, 'mixed', 'Prices & Payment', 'Fiyat ve Ödeme', 25, 4, TRUE FROM public.units u WHERE u.slug = 'u_a1_10' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a1_11_1', 1, 'listening', 'Finding Your Way', 'Yolunu Bulma', 25, 4, TRUE FROM public.units u WHERE u.slug = 'u_a1_11' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a1_12_1', 1, 'speaking', 'Real-World Small Talk', 'Gerçek Hayat Sohbeti', 30, 3, TRUE FROM public.units u WHERE u.slug = 'u_a1_12' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a2_1_1', 1, 'reading', 'Booking a Trip (A2 Preview)', 'Seyahat Rezervasyonu (A2 Önizleme)', 25, 3, TRUE FROM public.units u WHERE u.slug = 'u_a2_1' ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.lessons (unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published) SELECT u.id, 'l_a2_2_1', 1, 'mixed', 'Weekend Plans (A2 Preview)', 'Hafta Sonu Planları (A2 Önizleme)', 30, 3, TRUE FROM public.units u WHERE u.slug = 'u_a2_2' ON CONFLICT (slug) DO NOTHING;

-- 5. Exercises & Options (idempotent per lesson_id + exercise_order)
DO $$
DECLARE v_lesson_id UUID; v_ex_id UUID;
BEGIN
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_pre_1_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'image_vocab', 'Choose the correct word.', 'Doğru cevabı seç.', 'apple', '"An" goes before a vowel sound, so "an apple" is correct.', 'Ünlü ses ile başlayan kelimelerden önce "an" kullanılır: "an apple" = bir elma.', 1, '{"displayText":"This is an _______.","audioText":"This is an apple."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'apple', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'banana', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'orange', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'word_matching', 'Match each English word with its Turkish meaning.', 'İngilizce kelimeleri Türkçe anlamlarıyla eşleştir.', '3/3', 'Knowing these core words helps you build first sentences right away.', 'Bu temel kelimeler ilk cümlelerini hemen kurmanı sağlar.', 1, '{"pairs":[{"left":"Hello","right":"Merhaba"},{"left":"Book","right":"Kitap"},{"left":"Water","right":"Su"}]}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 3) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 3, 'listening', 'Listen carefully and choose the sentence you heard.', 'Dikkatlice dinle ve duyduğun cümleyi seç.', 'Hello! This is my book.', 'Focus on the final noun sound: "book".', 'Cümle sonundaki kelime sesine odaklan: "book".', 1, '{"audioText":"Hello! This is my book."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Hello! This is my book.', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Goodbye! This is my water.', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Hello! This is an apple.', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 4) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 4, 'pronunciation', 'Read the greeting aloud clearly.', 'Selamlama cümlesini sesli ve net oku.', 'Hello! I drink water every morning.', 'Speak steadily and pause slightly after "Hello!".', '"Hello!" kelimesinden sonra kısa bir nefes vererek sakin konuş.', 1, '{"displayText":"Hello! I drink water every morning.","audioText":"Hello! I drink water every morning."}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a1_1_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'multiple_choice', 'Which question asks for the letters of a name?', 'Bir ismin harflerini sormak için hangi soru kullanılır?', 'How do you spell your name?', '"Spell" means naming or writing letters in order.', '"Spell" harfleri sırayla söylemek veya yazmak anlamına gelir.', 1, '{}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'How do you spell your name?', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Where is your name?', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'What time is your name?', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'spelling', 'Type the English word for "harf".', '"Harf" kelimesinin İngilizcesini yaz.', 'letter', '"Letter" is spelled L-E-T-T-E-R with a double t.', '"Letter" kelimesi çift t harfi ile yazılır.', 1, '{"displayText":"Clue: L _ T T _ R","audioText":"letter"}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 3) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 3, 'listening', 'Listen and choose the word you hear.', 'Dinle ve duyduğun kelimeyi seç.', 'sound', 'Notice the "s" start and "ou" diphthong in "sound".', '"sound" kelimesi "s" ile başlar ve "au" benzeri ses verir.', 1, '{"audioText":"Please spell the word sound."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'sound', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'round', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'sand', FALSE, 2);
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a1_2_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'multiple_choice', 'It is 8:00 AM. Which greeting fits best?', 'Saat sabah 08:00. En uygun selamlaşma hangisidir?', 'Good morning!', 'We say "Good morning" from sunrise until noon.', 'Öğleden önce "Good morning" kullanılır.', 1, '{}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Good morning!', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Good night!', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Goodbye!', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'sentence_ordering', 'Put the words in the correct order.', 'Kelimeleri doğru sıraya diz.', 'I am fine, thank you.', 'Subject "I" + verb "am" + adjective "fine" + polite closing.', 'Özne "I" + fiil "am" + durum "fine" + "thank you".', 1, '{"wordsToOrder":["thank","I","fine,","am","you."]}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 3) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 3, 'translation', 'Translate into English: "Yardımın için teşekkür ederim."', 'İngilizceye çevir: "Yardımın için teşekkür ederim."', 'Thank you for your help.', '"For your help" means "yardımın için".', '"For your help" = yardımın için.', 1, '{}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Thank you for your help.', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Good morning to you.', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Excuse me, please.', FALSE, 2);
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a1_3_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'fill_blank', 'Complete the sentence.', 'Cümleyi tamamla.', 'is', 'Use "is" with singular third-person subjects like "she".', '"She" öznesiyle "is" kullanılır.', 1, '{"displayText":"She _______ a university student."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'am', FALSE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'is', TRUE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'are', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'reading', 'Where is Maya from?', 'Maya nerelidir?', 'Canada', 'She studies in London, but she is from Canada.', 'Londra’da okuyor ama Kanadalıdır.', 1, '{"readingPassage":"Hello! My name is Maya. I am twenty-one years old and I am from Canada. I am a student in London."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Canada', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'London', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Turkey', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 3) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 3, 'writing', 'Write 2 short sentences introducing yourself (name + country or job).', 'Kendini tanıtan 2 kısa İngilizce cümle yaz (isim + ülke veya iş).', 'free_response', 'Our AI teacher evaluates clarity, grammar, and natural A1 phrasing.', 'AI öğretmen cümlenin anlaşılırlığını ve dil bilgisini değerlendirir.', 1, '{"rubric":"Uses \"My name is...\" / \"I am from...\" cleanly."}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a1_4_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'fill_blank', 'Choose the correct preposition.', 'Doğru edatı seç.', 'at', 'We always use "at" with exact clock times.', 'Tam saatlerle "at" kullanılır.', 1, '{"displayText":"The English lesson starts _______ ten o''clock."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'at', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'in', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'on', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'sentence_ordering', 'Arrange the words to ask the time.', 'Saati sormak için kelimeleri sırala.', 'What time is it?', 'Standard question: What time + is + it?', 'Standart soru kalıbı: What time is it?', 1, '{"wordsToOrder":["it?","time","What","is"]}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a1_5_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'fill_blank', 'Choose the right word.', 'Doğru kelimeyi seç.', 'brother', '"Brother" is a male sibling.', '"Brother" erkek kardeş anlamına gelir.', 1, '{"displayText":"I have one older _______ and one sister."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'brother', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'kitchen', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'minute', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'word_matching', 'Match family words.', 'Aile kelimelerini eşleştir.', '3/3', 'These nouns are essential in everyday personal introductions.', 'Günlük sohbetlerde en sık kullanılan aile kelimeleridir.', 1, '{"pairs":[{"left":"Mother","right":"Anne"},{"left":"Brother","right":"Erkek kardeş"},{"left":"Family","right":"Aile"}]}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a1_6_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'fill_blank', 'Choose the correct verb form.', 'Doğru fiil şeklini seç.', 'wakes up', 'Add -s for "he / she / it" in Present Simple.', 'Geniş zamanda "he" öznesiyle fiil -s alır.', 1, '{"displayText":"He _______ at seven every weekday."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'wake up', FALSE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'wakes up', TRUE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'waking up', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'reading', 'What does Emre do after breakfast?', 'Emre kahvaltıdan sonra ne yapar?', 'Studies English', 'The text states: "At 8:00, he studies English for twenty minutes."', 'Metinde saat 8:00’de 20 dakika İngilizce çalıştığı belirtiliyor.', 1, '{"readingPassage":"Emre wakes up at 7:00. He eats breakfast with his family at 7:30. At 8:00, he studies English for twenty minutes."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Studies English', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Goes to sleep', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Shops for clothes', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 3) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 3, 'speaking', 'Say what time you wake up and have breakfast.', 'Saat kaçta uyandığını ve kahvaltı yaptığını söyle.', 'I wake up at seven and eat breakfast.', 'Combine two habits with "and" for smooth A1 flow.', 'İki alışkanlığı "and" bağlacıyla akıcı biçimde birleştirebilirsin.', 1, '{"displayText":"I wake up at seven and eat breakfast.","audioText":"I wake up at seven and eat breakfast."}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a1_7_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'multiple_choice', 'Which order is the most polite?', 'En nazik sipariş cümlesi hangisidir?', 'I would like tea, please.', '"I would like ... please" is the gold standard for polite requests.', '"I would like ... please" en nazik rica kalıbıdır.', 1, '{}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'I would like tea, please.', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Give me tea now.', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Tea for me.', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'word_matching', 'Match food and drink vocabulary.', 'Yiyecek ve içecekleri eşleştir.', '3/3', 'Daily cafe and grocery essentials.', 'Günlük kafe ve market alışverişinde temel kelimelerdir.', 1, '{"pairs":[{"left":"Apple","right":"Elma"},{"left":"Bread","right":"Ekmek"},{"left":"Tea","right":"Çay"}]}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a1_8_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'fill_blank', 'Choose the correct phrase.', 'Doğru yapıyı seç.', 'There are', '"Two chairs" is plural, so use "There are".', '"Two chairs" çoğul olduğu için "There are" kullanılır.', 1, '{"displayText":"_______ two chairs in the kitchen."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'There is', FALSE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'There are', TRUE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'There am', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'spelling', 'Type the English word for "mutfak".', '"Mutfak" kelimesinin İngilizcesini yaz.', 'kitchen', '"Kitchen" is spelled K-I-T-C-H-E-N.', '"Kitchen" kelimesi K-I-T-C-H-E-N şeklinde yazılır.', 1, '{"displayText":"Clue: K _ T _ H _ N","audioText":"kitchen"}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 3) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 3, 'listening', 'Listen and choose what is in the room.', 'Dinle ve odada ne olduğunu seç.', 'A chair by the desk', 'Listen for the singular phrase "a chair".', 'Tekil "a chair" ifadesine dikkat et.', 1, '{"audioText":"There is a chair by the desk."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'A chair by the desk', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Two beds in the kitchen', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'A station near the park', FALSE, 2);
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a1_9_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'multiple_choice', 'Where do you go to catch a train?', 'Trene binmek için nereye gidersin?', 'The station', 'Trains depart from the train station.', 'Trenler istasyondan kalkar.', 1, '{}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'The station', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'The kitchen', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'The library', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'reading', 'What is next to the park?', 'Parkın bitişiğinde ne var?', 'The library', 'The text states: "There is a library next to the park."', 'Metinde kütüphanenin parkın bitişiğinde olduğu belirtiliyor.', 1, '{"readingPassage":"My neighborhood is quiet and friendly. There is a library next to the park, and the train station is opposite the cafe."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'The library', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'The train station', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'A hotel', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 3) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 3, 'word_matching', 'Match city places.', 'Şehir yerlerini eşleştir.', '3/3', 'Practice pairing common place nouns quickly.', 'Sık kullanılan yer adlarını hızlıca eşleştirmeye çalış.', 1, '{"pairs":[{"left":"Library","right":"Kütüphane"},{"left":"Station","right":"İstasyon"},{"left":"Today","right":"Bugün"}]}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a1_10_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'fill_blank', 'Complete the question.', 'Soruyu tamamla.', 'How much', '"How much" asks for a price.', 'Fiyat sormak için "How much" kullanılır.', 1, '{"displayText":"_______ is this book?"}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'How much', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'How old', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'How tall', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'sentence_ordering', 'Arrange the words to ask about paying by card.', 'Kartla ödemeyi sormak için kelimeleri sırala.', 'Can I pay by card?', 'Polite payment question: Can I + pay by card?', 'Nazik ödeme sorusu: Can I pay by card?', 1, '{"wordsToOrder":["by","pay","card?","I","Can"]}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 3) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 3, 'translation', 'Translate: "Bu gömleğin fiyatı nedir?"', 'İngilizceye çevir: "Bu gömleğin fiyatı nedir?"', 'What is the price of this shirt?', '"Price" translates to "fiyat".', '"Price" kelimesi "fiyat" demektir.', 1, '{}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'What is the price of this shirt?', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Where is this shirt?', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Do you like this shirt?', FALSE, 2);
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a1_11_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'multiple_choice', 'Which phrase means "sola dön"?', '"Sola dön" anlamına gelen ifade hangisidir?', 'Turn left', '"Left" means sol; "right" means sağ.', '"Left" sol, "right" sağ demektir.', 1, '{}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Turn left', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Go straight', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Turn right', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'listening', 'Listen carefully and choose the direction you hear.', 'Dikkatlice dinle ve duyduğun yönü seç.', 'Go straight, then turn left', 'Focus on the two sequence verbs: "go straight" and "turn left".', 'İki ardışık yönergeye odaklan: düz git ve sola dön.', 1, '{"audioText":"Go straight for two blocks and turn left."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Go straight, then turn left', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Turn right immediately', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Stop at the cafe', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 3) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 3, 'speaking', 'Practice asking for directions politely.', 'Kibarca yol tarifi istemeyi sesli pratik et.', 'Excuse me, where is the train station?', 'Start with "Excuse me" to get attention politely.', 'Dikkat çekmek için cümleye "Excuse me" ile başlamak naziktir.', 1, '{"displayText":"Excuse me, where is the train station?","audioText":"Excuse me, where is the train station?"}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a1_12_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'multiple_choice', 'What do you say when you did not hear clearly?', 'Tam duyamadığında ne dersin?', 'Excuse me, can you repeat that?', '"Repeat that" politely asks someone to say the sentence again.', '"Repeat that" cümleyi tekrar etmesini kibarca rica eder.', 1, '{}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Excuse me, can you repeat that?', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Have a nice weekend!', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'I am from Ankara.', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'writing', 'Write a polite 2-sentence message wishing a friend a good weekend.', 'Bir arkadaşına iyi hafta sonları dileyen 2 cümlelik nazik bir mesaj yaz.', 'free_response', 'Gemini teacher checks clarity, warmth, and grammar.', 'AI öğretmen açıklığı, nezaketi ve dil bilgisini kontrol eder.', 2, '{}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a2_1_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'multiple_choice', 'What does a "return ticket" include?', '"Return ticket" neyi kapsar?', 'Travel there and back', 'A return ticket covers both departure and return journeys.', 'Gidiş-dönüş bileti hem gidiş hem dönüş yolculuğunu kapsar.', 1, '{}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Travel there and back', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Only one direction', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'Free breakfast', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'sentence_ordering', 'Put the words in order to confirm a booking.', 'Rezervasyon doğrulamak için kelimeleri sırala.', 'We have a reservation.', 'Use "We have a reservation" at hotels and restaurants.', 'Otel ve restoranlarda "We have a reservation." kalıbı kullanılır.', 2, '{"wordsToOrder":["a","have","reservation.","We"]}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
  END IF;
  SELECT id INTO v_lesson_id FROM public.lessons WHERE slug = 'l_a2_2_1' LIMIT 1;
  IF v_lesson_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 1) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 1, 'fill_blank', 'Choose the correct form.', 'Doğru yapıyı seç.', 'is going to', 'Use "is going to" with "she" before a base verb.', '"She" öznesiyle "is going to" kullanılır.', 1, '{"displayText":"She _______ travel by train tomorrow."}'::jsonb) RETURNING id INTO v_ex_id;
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'is going to', TRUE, 0);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'are going', FALSE, 1);
      INSERT INTO public.exercise_options (exercise_id, label, is_correct, sort_order) VALUES (v_ex_id, 'going', FALSE, 2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE lesson_id = v_lesson_id AND exercise_order = 2) THEN
      INSERT INTO public.exercises (lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, explanation_en, explanation_tr, difficulty, assessment_criteria) VALUES (v_lesson_id, 2, 'writing', 'Write 2 sentences about your weekend plans using "going to".', '"going to" kullanarak hafta sonu planlarınla ilgili 2 cümle yaz.', 'free_response', 'Our AI teacher evaluates your A2 grammar and clarity.', 'AI öğretmen A2 dil bilgisi ve anlaşılırlığı değerlendirir.', 2, '{}'::jsonb) RETURNING id INTO v_ex_id;
    END IF;
  END IF;
END $$;
