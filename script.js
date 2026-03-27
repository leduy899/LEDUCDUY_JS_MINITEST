let employees = JSON.parse(localStorage.getItem("employees")) || [];
let currentPage = 1;
let pageSize = 5;

// DOM
const tableBody = document.getElementById("tableBody");
const totalBadge = document.getElementById("totalBadge");
const listCount = document.getElementById("listCount");
const emptyState = document.getElementById("emptyState");
const paginationInfo = document.getElementById("pageInfo");
const paginationContainer = document.getElementById("pagination");

const formTitle = document.getElementById("formTitle");
const btnSubmit = document.getElementById("btnSubmit");
const btnReset = document.querySelector(".btn-secondary");
const editIdInput = document.getElementById("editId");

const inputName = document.getElementById("inputName");
const inputDob = document.getElementById("inputDob");
const inputEmail = document.getElementById("inputEmail");
const inputAddress = document.getElementById("inputAddress");

const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const pageSizeSelect = document.getElementById("pageSizeSelect");

const saveToLocalStorage = () => {
  localStorage.setItem("employees", JSON.stringify(employees));
};
//Format date
const formatDateToDisplay = (dateString) => {
  if (!dateString) {
    return "";
  }
  const [year, month, day] = dateString.split("-");
  return `${day}/${month}/${year}`;
};
//Render
const renderTable = () => {
  //Filter khi tìm kiếm
  const keyword = searchInput.value.trim().toLowerCase();
  let filteredData = employees.filter(
    (employee) =>
      employee.name.toLowerCase().includes(keyword) ||
      employee.email.toLowerCase().includes(keyword),
  );

  // sort
  const sortValue = sortSelect.value;
  if (sortValue === "name_asc") {
    filteredData.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortValue === "name_desc") {
    filteredData.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sortValue === "dob_asc") {
    filteredData.sort((a, b) => new Date(a.dob) - new Date(b.dob));
  } else if (sortValue === "dob_desc") {
    filteredData.sort((a, b) => new Date(b.dob) - new Date(a.dob));
  } else {
    //sắp xếp mặc định
    filteredData.sort((a, b) => a.id - b.id);
  }

  // Cập nhật số lượng
  const totalItems = filteredData.length;
  totalBadge.textContent = `${employees.length} nhân viên`;
  listCount.textContent = `${totalItems} kết quả`;

  // pagination
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  if (currentPage > totalPages) currentPage = totalPages;

  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedData = filteredData.slice(startIndex, endIndex);

  // render HTML
  tableBody.innerHTML = "";

  if (paginatedData.length === 0) {
    emptyState.style.display = "block";
    if (keyword !== "") {
      emptyState.querySelector("p").textContent =
        "Không tìm thấy nhân viên phù hợp.";
    } else {
      emptyState.querySelector("p").textContent =
        "Chưa có nhân viên nào. Hãy thêm nhân viên đầu tiên!";
    }
    paginationInfo.innerHTML = `Hiển thị <strong>0–0</strong> trong tổng số <strong>0</strong>`;
    paginationContainer.innerHTML = "";
    return;
  }

  emptyState.style.display = "none";

  paginatedData.forEach((employee, index) => {
    const stt = startIndex + index + 1;
    const tr = document.createElement("tr");
    tr.innerHTML = `
            <td>${stt}</td>
            <td class="td-name">${employee.name}</td>
            <td>${formatDateToDisplay(employee.dob)}</td>
            <td class="td-email">${employee.email}</td>
            <td>${employee.address || ""}</td>
            <td>
                <div class="td-actions">
                    <button class="btn btn-sm btn-edit" onclick="handleEdit(${employee.id})">✏ Sửa</button>
                    <button class="btn btn-sm btn-delete" onclick="handleDelete(${employee.id}, '${employee.name}')">✕ Xóa</button>
                </div>
            </td>
        `;
    tableBody.appendChild(tr);
  });

  // render thông tin và nút phân trang
  paginationInfo.innerHTML = `Hiển thị <strong>${totalItems > 0 ? startIndex + 1 : 0}–${endIndex}</strong> trong tổng số <strong>${totalItems}</strong> nhân viên`;
  renderPaginationControls(totalPages);
};

// render nút phân trang
const renderPaginationControls = (totalPages) => {
  paginationContainer.innerHTML = "";

  const btnPrev = document.createElement("button");
  btnPrev.className = "page-btn";
  btnPrev.textContent = "‹";
  btnPrev.disabled = currentPage === 1;
  btnPrev.onclick = () => {
    currentPage--;
    renderTable();
  };
  paginationContainer.appendChild(btnPrev);

  for (let i = 1; i <= totalPages; i++) {
    const btnPage = document.createElement("button");
    btnPage.className = `page-btn ${i === currentPage ? "active" : ""}`;
    btnPage.textContent = i;
    btnPage.onclick = () => {
      currentPage = i;
      renderTable();
    };
    paginationContainer.appendChild(btnPage);
  }

  const btnNext = document.createElement("button");
  btnNext.className = "page-btn";
  btnNext.textContent = "›";
  btnNext.disabled = currentPage === totalPages;
  btnNext.onclick = () => {
    currentPage++;
    renderTable();
  };
  paginationContainer.appendChild(btnNext);
};

//validate
const validateForm = (name, dob, email, currentId) => {
  if (!name) {
    Swal.fire("Lỗi", "Họ và tên không được để trống.", "error");
    return false;
  }
  if (!dob) {
    Swal.fire("Lỗi", "Ngày sinh không được để trống.", "error");
    return false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    Swal.fire(
      "Lỗi",
      "Email không được để trống và phải đúng định dạng.",
      "error",
    );
    return false;
  }

  // Kiểm tra trùng email
  const isDuplicateEmail = employees.some(
    (element) =>
      element.email === email && String(element.id) !== String(currentId),
  );
  if (isDuplicateEmail) {
    Swal.fire("Lỗi", "Email này đã tồn tại cho một nhân viên khác.", "error");
    return false;
  }

  return true;
};

// thêm || cập nhật
btnSubmit.addEventListener("click", (element) => {
  element.preventDefault();

  const idToEdit = editIdInput.value;
  const name = inputName.value.trim();
  const dob = inputDob.value;
  const email = inputEmail.value.trim();
  const address = inputAddress.value.trim();

  if (!validateForm(name, dob, email, idToEdit)) return;

  if (idToEdit) {
    // Cập nhật nhân viên
    const Index = employees.findIndex(
      (employee) => String(employee.id) === idToEdit,
    );
    if (Index > -1) {
      employees[Index] = {
        ...employees[Index],
        name,
        dob,
        email,
        address,
      };
      Swal.fire("Thành công", "Cập nhật nhân viên thành công!", "success");
    }
  } else {
    // Thêm nhân viên mới
    // Sinh ID tự động tăng
    let newId = employees.length + 1;
    while (employees.some((employee) => employee.id === newId)) {
      newId++;
    }

    const newEmployee = { id: newId, name, dob, email, address };
    employees.push(newEmployee);
    Swal.fire("Thành công", "Thêm nhân viên thành công!", "success");
  }

  saveToLocalStorage();
  resetForm();
  currentPage = 1;
  renderTable();
});

// Chuyển form sang chế độ Sửa
window.handleEdit = (id) => {
  const emp = employees.find((element) => element.id === id);
  if (!emp) return;

  editIdInput.value = emp.id;
  inputName.value = emp.name;
  inputDob.value = emp.dob;
  inputEmail.value = emp.email;
  inputAddress.value = emp.address || "";

  formTitle.textContent = "Cập nhật nhân viên";
  btnSubmit.textContent = "Lưu thay đổi";
};

// Xóa
window.handleDelete = (id, name) => {
  Swal.fire({
    title: "Xác nhận xóa",
    text: `Bạn có chắc muốn xóa nhân viên ${name} không?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#c0392b",
    cancelButtonColor: "#999",
    confirmButtonText: "Có, xóa!",
    cancelButtonText: "Hủy",
  }).then((result) => {
    if (result.isConfirmed) {
      employees = employees.filter((employee) => employee.id !== id);
      saveToLocalStorage();
      Swal.fire("Đã xóa!", "Xóa nhân viên thành công!", "success");
      currentPage = 1;
      renderTable();
    }
  });
};

// Làm mới form
const resetForm = () => {
  editIdInput.value = "";
  inputName.value = "";
  inputDob.value = "";
  inputEmail.value = "";
  inputAddress.value = "";

  formTitle.textContent = "Thêm nhân viên mới";
  btnSubmit.textContent = "Thêm nhân viên";
};
btnReset.addEventListener("click", (element) => {
  element.preventDefault();
  resetForm();
});

// 3 sự kiện cùng lúc search, sort và đổi số trang
searchInput.addEventListener("input", () => {
  currentPage = 1;
  renderTable();
});

sortSelect.addEventListener("change", () => {
  renderTable();
});

pageSizeSelect.addEventListener("change", (element) => {
  pageSize = parseInt(element.target.value);
  currentPage = 1;
  renderTable();
});
const init = () => {
  pageSizeSelect.value = "5";
  renderTable();
};
init();
