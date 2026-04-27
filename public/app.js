async function addItem() {
    const name = document.getElementById('name').value;
    const description = document.getElementById('desc').value;

    await fetch('/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description })
    });
    location.reload(); // Перезагружаем страницу, чтобы увидеть изменения
}

async function deleteItem(id) {
    if (confirm('Удалить блюдо?')) {
        await fetch(`/items/${id}`, { method: 'DELETE' });
        document.getElementById(`item-${id}`).remove();
    }
}

async function editItem(id) {
    const newName = prompt('Новое название:');
    const newDesc = prompt('Новое описание:');
    if (newName && newDesc) {
        await fetch(`/items/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newName, description: newDesc })
        });
        location.reload();
    }
}