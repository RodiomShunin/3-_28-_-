//3-ю даюоратоную работу выполнил Шунин Р.И.25ВП2. 28 вариант
// Массив всех записей.
var records = [];
// Счётчик для порядкового номера строки в таблице
var counter = 1;
// Идентификатор активного таймера. null — таймер не запущен
var currentTimer = null;
/**
 * Главная функция. Точка входа — вызывается при нажатии любой кнопки.
 * Выполняет все проверки и запускает добавление записи.
 * 
 * @param {String} mode - режим запуска:
 *   "schedule" — запуск по расписанию (время из поля ввода)
 *   "now"      — запуск прямо сейчас (время берётся текущее)
 * @returns {undefined}
 */
function mainFunction(mode) {

    var text = document.getElementById("msgText").value.trim();
    var duration = parseInt(document.getElementById("duration").value);
    var startTime = document.getElementById("startTime").value;
    var errorBlock = document.getElementById("errorBlock");
    
    errorBlock.innerHTML = "";

    if (text === "") {
        errorBlock.innerHTML = "Ошибка: введите текст сообщения!";
        return;
    }

    if (isNaN(duration) || duration <= 0) {
        errorBlock.innerHTML = "Ошибка: длительность должна\n\
                                быть положительным числом!";
        return;
    }
    
    if (mode === "now") {
   
        var now = new Date();
        var h = now.getHours();
        var m = now.getMinutes();
        var s = now.getSeconds();

        if (h < 10) h = "0" + h;
        if (m < 10) m = "0" + m;
        if (s < 10) s = "0" + s;

        startTime = h + ":" + m + ":" + s;

        document.getElementById("startTime").value = startTime;
    } else {
о
        if (startTime === "") {
            errorBlock.innerHTML = "Ошибка: укажите время начала!";
            return;
        }
    }

    for (var i = 0; i < records.length; i++) {
        if (records[i].text === text) {
            alert("Такие данные уже были занесены в таблицу!");
            return;
        }
    }
    var newStartSeconds = timeToSeconds(startTime);
    var newEndSeconds = newStartSeconds + duration;
    for (var i = 0; i < records.length; i++) {

        if (records[i].status === "выполнено") {
            continue;
        }
        
        var existStart = timeToSeconds(records[i].startTime);
        var existEnd = existStart + records[i].duration;

        if (newStartSeconds < existEnd && newEndSeconds > existStart) {
            errorBlock.innerHTML = "Ошибка: конфликт по времени!";
            return;
        }
    }
    addRecord(text, startTime, duration);
}

/**
 * Функция перевода строки времени в количество секунд от полуночи
 * 
 * @param {String} timeStr - строка времени в формате "чч:мм:сс"
 * @returns {Number} - количество секунд от начала суток
 */
function timeToSeconds(timeStr) {
    var parts = timeStr.split(":");
    var hours = parseInt(parts[0]);
    var minutes = parseInt(parts[1]);
    var seconds = parseInt(parts[2]);
    return hours * 3600 + minutes * 60 + seconds;
}

/**
 * Функция добавления записи в массив и в таблицу, а также запуска планировщика
 * 
 * @param {String} text - текст сообщения
 * @param {String} startTime - время начала ("14:30:25")
 * @param {Number} duration - длительность показа в секундах
 * @returns {undefined}
 */
function addRecord(text, startTime, duration) {
    var newRecord = {
        text: text,
        startTime: startTime,
        duration: duration,
        status: "ожидает выполнения"
    };
    records.push(newRecord);

    var tbody = document.getElementById("tableBody");
    var rowHTML = "<tr>";

    rowHTML += "<td>" + counter + "</td>";
    rowHTML += "<td>" + text + "</td>";
    rowHTML += "<td>" + startTime + "</td>";
    rowHTML += "<td>" + duration + " сек</td>";
    // Ячейка с уникальным id для последующего обновления статуса
    rowHTML += "<td id='status-" + (records.length - 1)
            + "'>ожидает выполнения</td>";
    rowHTML += "</tr>";

    tbody.innerHTML += rowHTML;

    counter++;

    scheduleMarquee(text, startTime, duration, records.length - 1);
}


/**
 * Функция планирования запуска бегущей строки в указанное время.
 * Вычисляет задержку от текущего момента до времени старта и ставит таймер.
 * 
 * @param {String} text - текст сообщения
 * @param {String} startTime - время запуска ("14:30:25")
 * @param {Number} duration - длительность показа в секундах
 * @param {Number} index - индекс записи в массиве records
 * @returns {undefined}
 */
function scheduleMarquee(text, startTime, duration, index) {
    var startSeconds = timeToSeconds(startTime);

    // Получаем текущее время в секундах
    var now = new Date();
    var nowSeconds = now.getHours() * 3600
                   + now.getMinutes() * 60
                   + now.getSeconds();

    var delaySeconds = startSeconds - nowSeconds;

    if (delaySeconds < 0) {
        delaySeconds = 0;
    }
    setTimeout(function () {
        startMarquee(text, duration, index);
    }, delaySeconds * 1000);
}

/**
 * Функция создания и запуска бегущей строки на странице.
 * Останавливает предыдущую строку, если она была.
 * Устанавливает таймер на автоматическую остановку.
 * 
 * @param {String} text - текст для отображения
 * @param {Number} duration - длительность показа в секундах
 * @param {Number} index - индекс записи в массиве records
 * @returns {undefined}
 */
function startMarquee(text, duration, index) {

    var area = document.getElementById("marqueeArea");
    stopMarquee();
    updateStatus(index, "выполняется");
    var marquee = document.createElement("marquee");
    marquee.scrollAmount = 5;    // Скорость движения
    marquee.behavior = "scroll"; // Тип движения
    marquee.direction = "left";  // Направление
    marquee.innerHTML = text;    // Текст
    marquee.id = "activeMarquee";// id для поиска при остановке
    
    area.innerHTML = "";
    area.appendChild(marquee);

    marquee.start();

    currentTimer = setTimeout(function () {
        stopMarquee();
        updateStatus(index, "выполнено");
    }, duration * 1000);
}


/**
 * Функция остановки и удаления текущей бегущей строки.
 * Отменяет таймер автоматической остановки.
 * 
 * @returns {undefined}
 */
function stopMarquee() {

    // Ищем бегущую строку по id
    var marquee = document.getElementById("activeMarquee");

    // Если элемент найден — останавливаем и удаляем
    if (marquee) {
        marquee.stop();
        marquee.remove();
    }

    // Отменяем таймер, если он был установлен
    if (currentTimer) {
        clearTimeout(currentTimer);
        currentTimer = null;
    }

    document.getElementById("marqueeArea").innerHTML = "";
}

/**
 * Функция обновления статуса записи в массиве records и в таблице
 * 
 * @param {Number} index - индекс записи в массиве records
 * @param {String} newStatus - новый статус
 * @returns {undefined}
 */
function updateStatus(index, newStatus) {

    records[index].status = newStatus;

    var statusCell = document.getElementById("status-" + index);

    if (statusCell) {
        statusCell.innerHTML = newStatus;
    }
}