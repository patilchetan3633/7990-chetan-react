import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const App = () => {


  const [data, setData] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', image: '' });
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});

  
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [totalPages, setTotalPages] = useState(1);


  const [showAll, setShowAll] = useState(false);

  const apiUrl = 'http://localhost:3001/users';

  const fetchData = async () => {
    try {

      let url;

      if (showAll) {

        url = apiUrl;
      } else {

        url = `${apiUrl}?q=${search}&_page=${page}&_limit=${limit}&status=true`;
      }

      const response = await axios.get(url);

      setData(response.data);

      
      const totalCount = response.headers['x-total-count'];
      if (totalCount) {
        setTotalPages(Math.ceil(totalCount / limit));
      }

    } catch (error) {
      console.error("Error fetching data", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, page, limit, showAll]);

  const validate = () => {
    let temp = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{10}$/;

    temp.name = form.name.length < 3 ? "Name must be 3+ characters" : "";
    temp.email = emailRegex.test(form.email) ? "" : "Enter valid email";
    temp.phone = phoneRegex.test(form.phone) ? "" : "Enter valid 10-digit number";
    temp.image = form.image.trim() === "" ? "Image URL required" : "";

    setErrors(temp);
    return Object.values(temp).every(x => x === "");
  };

  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (editId) {
      await axios.put(`${apiUrl}/${editId}`, { ...form, status: true });
    } else {
      await axios.post(apiUrl, { ...form, status: true });
    }

    resetForm();
    fetchData();
  };

  
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure to delete (Soft Delete)?")) {
      await axios.patch(`${apiUrl}/${id}`, { status: false });
      fetchData();
    }
  };


  const handleEdit = (user) => {
    setForm({
      name: user.name,
      email: user.email,
      phone: user.phone,
      image: user.image
    });
    setEditId(user.id);
  };

  const resetForm = () => {
    setForm({ name: '', email: '', phone: '', image: '' });
    setEditId(null);
    setErrors({});
  };

  return (
    <div className="container">
      <h2>CRUD Operations</h2>

      
      <form className="form" onSubmit={handleSubmit}>

        <input
          type="text"
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        {errors.name && <span className="error">{errors.name}</span>}

        <input
          type="text"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        {errors.email && <span className="error">{errors.email}</span>}

        <input
          type="text"
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        {errors.phone && <span className="error">{errors.phone}</span>}

        <input
          type="text"
          placeholder="Image URL"
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
        />
        {errors.image && <span className="error">{errors.image}</span>}

        <button type="submit">
          {editId ? 'Update User' : 'Add User'}
        </button>

        {editId && (
          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      
      <div className="controls">

        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />

        {/* <select
          value={limit}
          onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
        >
          <option value="5">5 Records</option>
          <option value="10">10 Records</option>
          <option value="15">15 Records</option>
        </select> */}

        <button onClick={() => setShowAll(!showAll)}>
          {showAll ? "Show Active Only" : "Show All Records"}
        </button>

      </div>

      
      <table border="1" cellPadding="10" style={{ width: '100%', marginTop: '20px' }}>
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {data.length > 0 ? (
            data.map((user) => (
              <tr key={user.id}>
                <td>
                  <img
                    src={user.image}
                    alt="user"
                    width="50"
                    height="50"
                    style={{ borderRadius: '50%' }}
                  />
                </td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.phone}</td>
                <td>{user.status ? "Active" : "Deleted"}</td>
                <td>
                  <button onClick={() => handleEdit(user)}>Edit</button>
                  <button onClick={() => handleDelete(user.id)}>Delete</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center', color: 'red' }}>
                No records found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      
      {!showAll && (
        <div className="pagination">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Prev
          </button>

          <span> Page {page} of {totalPages} </span>

          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}

    </div>
  );
};

export default App;