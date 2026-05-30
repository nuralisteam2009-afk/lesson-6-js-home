// ============================================================================
// ЗАДАЧА 1: Таймер обратного отсчёта 
// ============================================================================
function countdown(seconds) {
    return new Promise((resolve) => {
        let current = seconds;
        const timer = setInterval(() => {
            if (current > 0) {
                console.log(' Задача 1 | Осталось секунд: ' + current + '...');
                current--;
            } else {
                clearInterval(timer);
                resolve();
            }
        }, 1000);
    });
}

// ============================================================================
// ЗАДАЧА 2: Retry механизм (Повторение при ошибках)
// ============================================================================
function retryFetch(url, maxRetries) {
    let attempt = 0;
    function makeRequest() {
        attempt++;
        console.log(' Задача 2 | Делаем запрос. Попытка №' + attempt);
        return fetch(url)
            .then(response => {
                if (!response.ok) throw new Error('Ошибка сервера'); 
                return response.json();
            })
            .catch(error => {
                console.log(' Задача 2 | Попытка №' + attempt + ' не удалась.');
                if (attempt >= maxRetries) {
                    throw new Error('Запрос провалился после ' + maxRetries + ' попыток.');
                }
                return new Promise(resolve => setTimeout(resolve, 1000)).then(() => makeRequest()); 
            });
    }
    return makeRequest();
}

// ============================================================================
// ЗАДАЧА 3: Promise.race с таймаутом
// ============================================================================
function fetchWithTimeout(url, timeout) {
    const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Timeout')), timeout);
    });
    const fetchPromise = fetch(url).then(response => response.json());
    return Promise.race([fetchPromise, timeoutPromise]);
}

// ============================================================================
// ЗАДАЧА 4: Очередь промисов (Ограничение одновременных задач)
// ============================================================================
function promiseQueue(tasks, concurrency) {
    const results = [];
    let currentIndex = 0;
    function worker() {
        if (currentIndex >= tasks.length) return Promise.resolve();
        const index = currentIndex++;
        return tasks[index]()
            .then(res => { results[index] = res; })
            .catch(err => { results[index] = err; })
            .then(() => worker());
    }
    const workers = [];
    const activeWorkersCount = Math.min(concurrency, tasks.length);
    for (let i = 0; i < activeWorkersCount; i++) {
        workers.push(worker());
    }
    return Promise.all(workers).then(() => results);
}

// ============================================================================
// ЗАДАЧА 5: Параллельные запросы с обработкой
// ============================================================================
function fetchAllUrls(urls) {
    const promises = urls.map(url => {
        return fetch(url)
            .then(response => response.ok ? response.json() : null)
            .catch(() => null);
    });
    return Promise.all(promises);
}


// ============================================================================
// АВТОМАТИЧЕСКИЙ ЗАПУСК ВСЕХ 5 ЗАДАЧ ПО ОЧЕРЕДИ
// ============================================================================
function runAllTasks() {

    // 1. Запуск Задачи 1 (Таймер на 3 секунды)
    countdown(3)
        .then(() => {
            console.log(' Задача 1 успешно завершена!\n');
            console.log('------------------------------------------------');
            
            // 2. Запуск Задачи 2 (Делаем 3 попытки стучаться по битой ссылке)
            console.log(' Запуск Задачи 2 (RetryFetch)...');
            return retryFetch('https://invalid-link-for-test.com/api', 3);
        })
        .catch((error) => {
            console.log(' Результат Задачи 2: ' + error.message);
            console.log(' Задача 2 успешно проверена!\n');
            console.log('------------------------------------------------');

            // 3. Запуск Задачи 3 (Ставим жесткий таймаут в 10мс, чтобы поймать ошибку времени)
            console.log(' Запуск Задачи 3 (FetchWithTimeout)...');
            return fetchWithTimeout('https://jsonplaceholder.typicode.com/todos/1', 10);
        })
        .catch((error) => {
            console.log(' Результат Задачи 3: ' + error.message + ' (Время ожидания ответа истекло)');
            console.log(' Задача 3 успешно проверена!\n');
            console.log('------------------------------------------------');

            // 4. Запуск Задачи 4 (Очередь из 4 задач, но выполняются максимум по 2 одновременно)
            console.log(' Запуск Задачи 4 (PromiseQueue)...');
            
            const makeTask = (id, ms) => () => new Promise(resolve => setTimeout(() => { 
                console.log('   Очередь | Подзадача ' + id + ' выполнена за ' + ms + 'мс'); 
                resolve('Ответ №' + id); 
            }, ms));

            const tasks = [makeTask(1, 300), makeTask(2, 100), makeTask(3, 200), makeTask(4, 50)];

            return promiseQueue(tasks, 2);
        })
        .then((queueResults) => {
            console.log(' Результат Задачи 4 (Собранные данные очереди):', queueResults);
            console.log(' Задача 4 успешно завершена!\n');
            console.log('------------------------------------------------');

            // 5. Запуск Задачи 5 (Один рабочий URL, второй — сломанный)
            console.log(' Запуск Задачи 5 (FetchAllUrls)...');
            const urls = [
                'https://jsonplaceholder.typicode.com/todos/1',
                'https://broken-link-site.com'
            ];
            return fetchAllUrls(urls);
        })
        .then((parallelResults) => {
            console.log(' Результат Задачи 5 (Второй массив стал null):', parallelResults);
            console.log(' Задача 5 успешно завершена!\n');
        });
}

runAllTasks();