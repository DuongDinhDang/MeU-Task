// ===== BACKEND BASE URL (PORT 7020) =====
const PRODUCT_API = "https://localhost:7020/api/products";
const CATEGORY_API = "https://localhost:7020/api/categories";

let page = 1;
let pageSize = 5;
let editingProductId = null;

// Load categories for select box
async function loadCategories() {
    try {
        const res = await fetch(`${CATEGORY_API}?page=1&pageSize=100`);
        const result = await res.json();

        const select = document.getElementById("categorySelect");
        select.innerHTML = '<option value="">-- Chọn loại sản phẩm --</option>';

        result.data.forEach((c) => {
            select.innerHTML += `<option value="${c.id}">${c.name}</option>`;
        });
    } catch (err) {
        console.error("Lỗi loadCategories:", err);
    }
}

// Load products
async function loadProducts() {
    try {
        const res = await fetch(`${PRODUCT_API}?page=${page}&pageSize=${pageSize}`);
        const result = await res.json();

        const tbody = document.getElementById("productTable");
        tbody.innerHTML = "";

        result.data.forEach((p) => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${p.id}</td>
                <td style="text-align: left; padding-left: 20px;">${p.name}</td>
                <td style="text-align: right; padding-right: 20px;">${p.price.toLocaleString("vi-VN")}</td>
                <td>${p.quantity}</td>
                <td>${p.category?.name ?? "Không có"}</td>
                <td>
                    <button class="btn-edit" onclick="editProduct(${p.id}, '${p.name.replace(/'/g, "\\'").replace(/"/g, "&quot;")}', ${p.price}, ${p.quantity}, ${p.categoryId})">✏️ Sửa</button>
                    <button class="btn-delete" onclick="deleteProduct(${p.id})">🗑️ Xóa</button>
                </td>
            `;
            tbody.appendChild(row);
        });

        document.getElementById("pageInfo").innerText = `Trang ${result.page} / ${result.totalPages}`;
    } catch (err) {
        console.error("Lỗi loadProducts:", err);
    }
}

function editProduct(id, name, price, quantity, categoryId) {
    editingProductId = id;
    document.getElementById("name").value = name;
    document.getElementById("price").value = price;
    document.getElementById("quantity").value = quantity;
    document.getElementById("categorySelect").value = categoryId;
    document.getElementById("formTitle").innerText = "Chỉnh sửa sản phẩm";
    document.getElementById("cancelBtn").style.display = "inline-block";
    document.getElementById("name").focus();
}

function cancelEdit() {
    editingProductId = null;
    document.getElementById("name").value = "";
    document.getElementById("price").value = "";
    document.getElementById("quantity").value = "";
    document.getElementById("categorySelect").selectedIndex = 0;
    document.getElementById("formTitle").innerText = "Thêm sản phẩm mới";
    document.getElementById("cancelBtn").style.display = "none";
}

async function saveProduct() {
    const name = document.getElementById("name").value.trim();
    const price = document.getElementById("price").value;
    const quantity = document.getElementById("quantity").value;
    const categoryId = document.getElementById("categorySelect").value;

    if (!name || !price || !quantity || !categoryId) {
        alert("Vui lòng nhập đầy đủ thông tin sản phẩm");
        return;
    }

    if (Number(price) <= 0) {
        alert("Giá sản phẩm phải lớn hơn 0");
        return;
    }

    if (Number(quantity) < 0) {
        alert("Số lượng không được âm");
        return;
    }

    const product = {
        name,
        price: Number(price),
        quantity: Number(quantity),
        categoryId: Number(categoryId),
        category: Number(categoryId), // Backend yêu cầu trường "Category"
    };

    try {
        let response;
        if (editingProductId === null) {
            // ADD
            console.log("Đang thêm sản phẩm:", product);
            response = await fetch(PRODUCT_API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(product),
            });
        } else {
            // UPDATE
            product.id = editingProductId;
            console.log("Đang cập nhật sản phẩm:", product);
            response = await fetch(PRODUCT_API, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(product),
            });
        }

        console.log("Response status:", response.status);

        if (response.ok) {
            if (editingProductId === null) {
                alert("Thêm sản phẩm thành công!");
            } else {
                alert("Cập nhật sản phẩm thành công!");
            }
            cancelEdit();
            loadProducts();
        } else {
            // Đọc chi tiết lỗi từ API
            const errorText = await response.text();
            console.error("Lỗi từ API:", errorText);
            let errorMessage = "Có lỗi xảy ra";
            try {
                const errorJson = JSON.parse(errorText);
                errorMessage = errorJson.message || errorJson.title || errorText;
            } catch (e) {
                errorMessage = errorText || `Lỗi ${response.status}: ${response.statusText}`;
            }
            alert(`Lỗi: ${errorMessage}`);
        }
    } catch (err) {
        console.error("Lỗi saveProduct:", err);
        alert("Có lỗi xảy ra: " + err.message);
    }
}

async function deleteProduct(id) {
    if (!confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) return;

    try {
        const response = await fetch(`${PRODUCT_API}/${id}`, {
            method: "DELETE",
        });
        if (response.ok) {
            alert("Xóa sản phẩm thành công!");
            loadProducts();
        } else {
            alert("Có lỗi khi xóa sản phẩm");
        }
    } catch (err) {
        console.error("Lỗi deleteProduct:", err);
        alert("Có lỗi xảy ra: " + err.message);
    }
}

function nextPage() {
    page++;
    loadProducts();
}

function prevPage() {
    if (page > 1) {
        page--;
        loadProducts();
    }
}

// INIT
loadCategories();
loadProducts();
