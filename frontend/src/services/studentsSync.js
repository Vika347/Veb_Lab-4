// Уведомление других вкладок об изменениях студентов
const channel = typeof BroadcastChannel === 'undefined'
    ? null
    : new BroadcastChannel('student-management-updates');

export function notifyStudentsChanged() {
    channel?.postMessage('updated');
}

// Подписка на изменения из других вкладок
export function onStudentsChanged(callback) {
    if (!channel) return () => {};

    const handler = () => callback();
    channel.addEventListener('message', handler);

    return () => channel.removeEventListener('message', handler);
}
