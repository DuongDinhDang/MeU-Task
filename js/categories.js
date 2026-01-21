// ===== BACKEND BASE URL (PORT 7020) =====
const API_URL = "https://localhost:7020/api/categories";

let page = 1;
let pageSize = 5;
let editingCategoryId = null;

async function loadCategories() {
    try {
        const res = await fetch(`${API_URL}?page=${page}&pageSize=${pageSize}`);
        const result = await res.json();

        const tbody = document.getElementById("categoryTable");
        tbody.innerHTML = "";

        result.data.forEach((c) => {
            const row = document.createElement("tr");
            const createdDate = c.createdAt ? new Date(c.createdAt).toLocaleDateString("vi-VN") : "-";
            const description = c.description || "-";
            const isActive = c.isActive ? "✅ Hoạt động" : "❌ Khóa";

            row.innerHTML = `
                <td>${c.id}</td>
                <td style="text-align: left; padding-left: 20px;">${c.name}</td>
                <td style="text-align: left; padding-left: 10px;">${description}</td>
                <td>${createdDate}</td>
                <td>${isActive}</td>
                <td>
                    <button class="btn-edit" onclick='editCategory(${JSON.stringify(c)})'>✏️ Sửa</button>
                    <button class="btn-delete" onclick="deleteCategory(${c.id})">🗑️ Xóa</button>
                </td>
            `;
            tbody.appendChild(row);
        });

        document.getElementById("pageInfo").innerText = `Trang ${result.page} / ${result.totalPages}`;
    } catch (err) {
        console.error("Lỗi loadCategories:", err);
    }
}

function editCategory(category) {
    editingCategoryId = category.id;
    document.getElementById("name").value = category.name || "";
    document.getElementById("description").value = category.description || "";
    document.getElementById("isActive").checked = category.isActive !== false;
    document.getElementById("formTitle").innerText = "Chỉnh sửa loại sản phẩm";
    document.getElementById("cancelBtn").style.display = "inline-block";
    document.getElementById("name").focus();
}

function cancelEdit() {
    editingCategoryId = null;
    document.getElementById("name").value = "";
    document.getElementById("description").value = "";
    document.getElementById("isActive").checked = true;
    document.getElementById("formTitle").innerText = "Thêm loại sản phẩm mới";
    document.getElementById("cancelBtn").style.display = "none";
}

async function saveCategory() {
    const name = document.getElementById("name").value.trim();
    const description = document.getElementById("description").value.trim();
    const isActive = document.getElementById("isActive").checked;

    if (!name) {
        alert("Vui lòng nhập tên loại sản phẩm");
        return;
    }

    const categoryData = {
        name,
        description: description || null,
        isActive,
    };

    try {
        let response;
        if (editingCategoryId === null) {
            // ADD
            console.log("Đang thêm loại sản phẩm:", categoryData);
            response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(categoryData),
            });
        } else {
            // UPDATE
            categoryData.id = editingCategoryId;
            console.log("Đang cập nhật loại sản phẩm:", categoryData);
            response = await fetch(API_URL, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(categoryData),
            });
        }

        if (response.ok) {
            if (editingCategoryId === null) {
                alert("Thêm loại sản phẩm thành công!");
            } else {
                alert("Cập nhật loại sản phẩm thành công!");
            }
            cancelEdit();
            loadCategories();
        } else {
            const errorText = await response.text();
            console.error("Lỗi từ API:", errorText);
            alert(`Lỗi: ${errorText}`);
        }
    } catch (err) {
        console.error("Lỗi saveCategory:", err);
        alert("Có lỗi xảy ra: " + err.message);
    }
}

async function deleteCategory(id) {
    if (!confirm("Xóa loại sản phẩm này?")) return;

    try {
        await fetch(`${API_URL}/${id}`, {
            method: "DELETE",
        });
        loadCategories();
    } catch (err) {
        console.error("Lỗi deleteCategory:", err);
    }
}

function nextPage() {
    page++;
    loadCategories();
}

function prevPage() {
    if (page > 1) {
        page--;
        loadCategories();
    }
}

// INIT
loadCategories();
loadCategories();
