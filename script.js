
window.onload = function () {

    // Интерактивная карта

    const mapContainer = document.getElementById("map");

    if (mapContainer) {

        if (typeof L !== "undefined") {

            const campus = [55.80341, 37.40968];

            const map = L.map("map").setView(campus, 16);

            L.tileLayer(
                "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
                {
                    maxZoom: 19,
                    attribution: "© OpenStreetMap contributors"
                }
            ).addTo(map);

            L.marker(campus)
                .addTo(map)
                .bindPopup(
                    "<b>МИЭМ НИУ ВШЭ</b><br>Таллинская улица, 34"
                );

        } else {

            mapContainer.textContent =
                "Карта не загрузилась. Проверьте подключение к интернету.";

        }
    }


    // Обработка формы обратной связи

    const feedbackForm = document.getElementById("feedback-form");
    const formResult = document.getElementById("form-result");

    if (feedbackForm) {

        feedbackForm.addEventListener("submit", function (event) {

            event.preventDefault();

            formResult.textContent =
                "Форма заполнена успешно. Это тестовое сообщение, оно не отправлено на сервер.";

            formResult.hidden = false;

        });

        feedbackForm.addEventListener("reset", function () {

            formResult.hidden = true;

        });
    }


    // Элементы виртуального чата

    const toggle = document.getElementById("chat-toggle");
    const panel = document.getElementById("chat-panel");
    const messages = document.getElementById("chat-messages");
    const chatForm = document.getElementById("chat-form");
    const input = document.getElementById("chat-input");
    const voice = document.getElementById("chat-voice");
    const voiceStatus = document.getElementById("voice-status");


    // Открытие и сворачивание чата

    toggle.addEventListener("click", function () {

        panel.hidden = !panel.hidden;

        if (panel.hidden) {
            toggle.textContent = "Чат со студентом";
        } else {
            toggle.textContent = "Свернуть чат";
        }

        toggle.setAttribute("aria-expanded", String(!panel.hidden));

    });


    // Ключевые слова и варианты автоматических ответов

    const replies = [

        {
            keys: ["привет", "здравств", "добрый"],
            answers: [
                "Привет! Чем могу помочь?",
                "Здравствуйте! Что хотите узнать об учёбе?",
                "Привет! Рад видеть тебя на моём сайте."
            ]
        },

        {
            keys: ["миэм", "кампус", "адрес", "где"],
            answers: [
                "МИЭМ находится на Таллинской улице, 34.",
                "Посмотри раздел «Мой кампус», там есть интерактивная карта."
            ]
        },

        {
            keys: ["вшэ", "вышк", "учёб", "учеб", "университет"],
            answers: [
                "Учёба в ВШЭ включает лекции, семинары и самостоятельную работу.",
                "Мне нравится применять полученные знания на практике.",
                "Не для школы, а для жизни мы учимся!"
            ]
        },

        {
            keys: ["веб", "html", "css", "javascript", "сайт", "программир"],
            answers: [
                "Этот сайт создан с помощью HTML, CSS и JavaScript.",
                "Веб-программирование позволяет создавать интерактивные сайты.",
                "Сейчас я изучаю разработку веб-страниц."
            ]
        },

        {
            keys: ["математ", "численн", "анализ"],
            answers: [
                "Моё направление обучения — прикладная математика.",
                "Численные методы помогают приближённо решать сложные задачи."
            ]
        },

        {
            keys: ["спасибо"],
            answers: [
                "Пожалуйста!",
                "Рад помочь!",
                "Обращайся!"
            ]
        }
    ];


    // Ответы при отсутствии ключевых слов

    const defaultReplies = [
        "Можешь рассказать подробнее?",
        "Попробуй спросить меня об учёбе или МИЭМ.",
        "Интересный вопрос!",
        "Давай обсудим это подробнее."
    ];


    // Выбор случайного ответа

    function randomReply(text) {

        const lower = text.toLowerCase();

        const topic = replies.find(function (item) {

            return item.keys.some(function (key) {

                return lower.includes(key);

            });

        });

        const options = topic ? topic.answers : defaultReplies;

        const randomIndex = Math.floor(
            Math.random() * options.length
        );

        return options[randomIndex];

    }


    // Добавление сообщения в чат

    function addMessage(text, sender) {

        const message = document.createElement("p");

        message.className = "chat-msg " + sender;

        message.textContent = text;

        messages.appendChild(message);

        messages.scrollTop = messages.scrollHeight;

        return message;

    }


    // Отправка текстового сообщения

    chatForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const text = input.value.trim();

        if (text === "") {
            return;
        }

        addMessage(text, "user");

        input.value = "";

        setTimeout(function () {

            addMessage(randomReply(text), "bot");

        }, 600);

    });


    // Запись голосовых сообщений

    let recorder = null;
    let stream = null;
    let chunks = [];


    // Завершение работы с микрофоном

    function resetRecording() {

        if (stream) {

            stream.getTracks().forEach(function (track) {

                track.stop();

            });

        }

        stream = null;
        recorder = null;

        voice.classList.remove("recording");

        voice.textContent = "🎤 Записать голосовое";

        voice.disabled = false;

    }


    // Обработчик кнопки записи

    voice.addEventListener("click", async function () {

        // Остановка текущей записи

        if (recorder && recorder.state === "recording") {

            voice.disabled = true;

            recorder.stop();

            return;

        }


        // Проверка поддержки записи звука

        if (
            !navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia ||
            typeof MediaRecorder === "undefined"
        ) {

            voiceStatus.textContent =
                "Запись недоступна. Откройте сайт через HTTPS или localhost.";

            return;

        }

        voice.disabled = true;

        voiceStatus.textContent =
            "Разрешите доступ к микрофону.";


        try {

            // Получение доступа к микрофону

            stream = await navigator.mediaDevices.getUserMedia({
                audio: true
            });

            recorder = new MediaRecorder(stream);

            chunks = [];


            // Сохранение записанных фрагментов

            recorder.addEventListener("dataavailable", function (event) {

                if (event.data.size > 0) {

                    chunks.push(event.data);

                }

            });


            // Создание голосового сообщения

            recorder.addEventListener("stop", function () {

                const audioBlob = new Blob(chunks, {
                    type: recorder.mimeType ||
                          (chunks[0] && chunks[0].type) ||
                          ""
                });

                resetRecording();

                if (!audioBlob.size) {

                    voiceStatus.textContent =
                        "Запись пуста. Попробуйте ещё раз.";

                    return;

                }


                // Создание аудиоплеера

                const audio = document.createElement("audio");

                audio.controls = true;

                audio.src = URL.createObjectURL(audioBlob);

                const message = addMessage(
                    "Голосовое сообщение",
                    "user"
                );

                message.appendChild(audio);

                messages.scrollTop = messages.scrollHeight;

                voiceStatus.textContent =
                    "Запись готова. Её можно прослушать в чате.";


                // Автоматический ответ

                setTimeout(function () {

                    addMessage(
                        "Голосовое получено в демонстрационном чате. Для ответа по теме напиши текстовое сообщение.",
                        "bot"
                    );

                }, 600);

            });


            // Начало записи

            recorder.start();

            voice.classList.add("recording");

            voice.textContent = "■ Остановить и отправить";

            voiceStatus.textContent = "Идёт запись...";

            voice.disabled = false;


        } catch (error) {

            resetRecording();

            voiceStatus.textContent =
                "Не удалось записать звук. Проверьте разрешение на микрофон.";

        }

    });

};
