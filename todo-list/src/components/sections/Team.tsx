import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { apiClient, API_BASE_URL } from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
import { ApiResponse, Employee } from '../../types/portfolio';
import { SectionHeader } from '../common/SectionHeader';
import { EmployeeCard } from '../ui/EmployeeCard';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

interface UserFormState {
  firstName: string;
  lastName: string;
  age: string;
  position: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
}

const emptyForm: UserFormState = {
  firstName: '',
  lastName: '',
  age: '',
  position: '',
  role: '',
  email: '',
  phone: '',
  location: 'თბილისი, საქართველო',
  bio: '',
};

export const Team: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState<UserFormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const [toast, setToast] = useState<{ show: boolean; title: string; body: string; isSuccess: boolean }>({
    show: false,
    title: '',
    body: '',
    isSuccess: true,
  });

  const showToast = (title: string, body: string, isSuccess = true) => {
    setToast({ show: true, title, body, isSuccess });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 4000);
  };

  const extractAxiosError = (err: unknown): string => {
    if (axios.isAxiosError(err)) {
      if (err.response?.data?.errors?.length) {
        return err.response.data.errors.join(', ');
      }
      if (err.response?.data?.message) {
        return err.response.data.message;
      }
      if (err.code === 'ERR_NETWORK') {
        return `სერვერთან კავშირი ვერ დამყარდა (${API_BASE_URL}). დარწმუნდით, რომ portfolio-backend გაშვებულია (npm start).`;
      }
      return err.message;
    }
    return 'მოულოდნელი შეცდომა';
  };

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    setAuthRequired(false);
    try {
      const response = await apiClient.get<Employee[]>('/users');
      setEmployees(response.data);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        setEmployees([]);
        setAuthRequired(true);
      } else {
        setError(extractAxiosError(err));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees, isAuthenticated]);

  const filteredEmployees = employees.filter((emp) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
    return (
      fullName.includes(q) ||
      (emp.position || '').toLowerCase().includes(q) ||
      (emp.role || '').toLowerCase().includes(q) ||
      (emp.email || '').toLowerCase().includes(q) ||
      (emp.location || '').toLowerCase().includes(q)
    );
  });

  const openAddModal = () => {
    setEditingEmployee(null);
    setFormData(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (emp: Employee) => {
    setEditingEmployee(emp);
    setFormData({
      firstName: emp.firstName || '',
      lastName: emp.lastName || '',
      age: String(emp.age ?? ''),
      position: emp.position || '',
      role: emp.role || '',
      email: emp.email || '',
      phone: emp.phone || '',
      location: emp.location || '',
      bio: emp.bio || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.age || !formData.position) return;

    setSubmitting(true);
    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      age: Number(formData.age),
      position: formData.position.trim(),
      role: formData.role.trim() || formData.position.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      location: formData.location.trim() || 'თბილისი, საქართველო',
      bio: formData.bio.trim(),
    };

    try {
      if (editingEmployee) {
        const res = await apiClient.put<ApiResponse<Employee>>(`/users/${editingEmployee._id}`, payload);
        const updatedUser = res.data.data;
        setEmployees((prev) => prev.map((u) => (u._id === editingEmployee._id ? updatedUser : u)));
        showToast(
          'PUT 200 OK',
          `მომხმარებელი „${updatedUser.firstName} ${updatedUser.lastName}“ განახლდა MongoDB-ში.`
        );
      } else {
        const res = await apiClient.post<ApiResponse<Employee>>('/users', payload);
        const createdUser = res.data.data;
        setEmployees((prev) => [createdUser, ...prev]);
        showToast(
          'POST 201 Created!',
          `მომხმარებელი „${createdUser.firstName} ${createdUser.lastName}“ დაემატა MongoDB-ში.`
        );
      }
      setIsModalOpen(false);
      setFormData(emptyForm);
      setEditingEmployee(null);
    } catch (err) {
      showToast('შეცდომა', extractAxiosError(err), false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, fullName: string) => {
    if (!window.confirm(`ნამდვილად გსურთ მომხმარებლის „${fullName}“ წაშლა ბაზიდან?`)) {
      return;
    }

    try {
      await apiClient.delete(`/users/${id}`);
      setEmployees((prev) => prev.filter((e) => e._id !== id));
      showToast('DELETE 200 OK', `მომხმარებელი „${fullName}“ წაიშალა MongoDB-დან.`);
    } catch (err) {
      showToast('წაშლის შეცდომა', extractAxiosError(err), false);
    }
  };

  return (
    <section id="team" className="mb-14 sm:mb-20">
      <SectionHeader
        badgeText="Express.js + MongoDB + Axios"
        badgeIcon="fa-solid fa-database"
        badgeVariant="emerald"
        title="მომხმარებლები & გუნდი (Backend API)"
        subtitle="მონაცემები დინამიურად იტვირთება თქვენი Express.js + MongoDB სერვერიდან (http://localhost:5000/api/users) Axios-ის გამოყენებით."
        action={
          isAuthenticated ? (
            <Button
              variant="primary"
              size="md"
              onClick={openAddModal}
              icon="fa-solid fa-user-plus"
            >
              მომხმარებლის დამატება (POST)
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate('/auth')}
              icon="fa-solid fa-right-to-bracket"
            >
              შესვლა / რეგისტრაცია
            </Button>
          )
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
            <i className="fa-solid fa-magnifying-glass"></i>
          </div>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="მოძებნეთ მომხმარებელი სახელით, პოზიციით ან ქალაქით..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition shadow-2xs"
          />
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 text-xs sm:text-sm">
          <span className="font-bold text-slate-700 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-2xs inline-flex items-center gap-1.5">
            <i className="fa-solid fa-users text-blue-600"></i>
            <span>სულ: {filteredEmployees.length} მომხმარებელი</span>
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              fetchEmployees();
            }}
            icon="fa-solid fa-rotate-right"
          >
            განახლება
          </Button>
        </div>
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs animate-pulse space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-slate-200 rounded-2xl"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 rounded-md w-3/4"></div>
                  <div className="h-3 bg-slate-200 rounded-md w-1/2"></div>
                </div>
              </div>
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <div className="h-3 bg-slate-200 rounded-md w-full"></div>
                <div className="h-3 bg-slate-200 rounded-md w-4/5"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {authRequired && !loading && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-3xl p-8 text-center my-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center text-2xl mb-3">
            <i className="fa-solid fa-lock"></i>
          </div>
          <h3 className="font-bold text-base sm:text-lg mb-1">
            მომხმარებლების სია დაცულია (საჭიროა JWT ავტორიზაცია)
          </h3>
          <p className="text-xs sm:text-sm text-amber-800 max-w-lg mx-auto mb-5">
            სერვერმა დააბრუნა <strong>401 Unauthorized</strong>. მონაცემების სანახავად და სამართავად გაიარეთ რეგისტრაცია ან შედით არსებული ანგარიშით.
          </p>
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/auth')}
            icon="fa-solid fa-right-to-bracket"
          >
            შესვლა ან რეგისტრაცია
          </Button>
        </div>
      )}

      {error && !authRequired && !loading && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-3xl p-6 text-center my-6">
          <i className="fa-solid fa-triangle-exclamation text-2xl text-rose-600 mb-2"></i>
          <h3 className="font-bold text-base mb-1">ბექენდ სერვერთან კავშირი ვერ მოხერხდა</h3>
          <p className="text-xs sm:text-sm text-rose-600 mb-4">{error}</p>
          <Button variant="danger" size="sm" onClick={fetchEmployees} icon="fa-solid fa-rotate-right">
            ხელახლა ცდა
          </Button>
        </div>
      )}

      {!loading && !error && !authRequired && filteredEmployees.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredEmployees.map((emp, index) => (
            <EmployeeCard
              key={emp._id}
              employee={emp}
              index={index}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {!loading && !error && !authRequired && filteredEmployees.length === 0 && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-10 text-center my-6">
          <i className="fa-solid fa-user-slash text-3xl text-slate-300 mb-3"></i>
          <h3 className="font-bold text-slate-800 text-base mb-1">მომხმარებელი ვერ მოიძებნა</h3>
          <p className="text-xs sm:text-sm text-slate-500">
            სცადეთ სხვა საძიებო სიტყვა ან დაამატეთ ახალი მომხმარებელი.
          </p>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEmployee ? 'მომხმარებლის რედაქტირება (PUT)' : 'მომხმარებლის დამატება (POST)'}
        subtitle={
          editingEmployee
            ? `PUT /api/users/${editingEmployee._id}`
            : 'გაგზავნის POST მოთხოვნას Axios-ით /api/users ენდფოინთზე'
        }
        icon={editingEmployee ? 'fa-solid fa-pen-to-square' : 'fa-solid fa-user-plus'}
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">სახელი *</label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="მაგ. ნინო"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">გვარი *</label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="მაგ. ბერიძე"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">ასაკი *</label>
              <input
                type="number"
                min={0}
                required
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                placeholder="22"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">პოზიცია *</label>
              <input
                type="text"
                required
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                placeholder="Developer / Designer"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">ელ-ფოსტა</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="nino@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">ტელეფონი</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+995 555 00 11 22"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">როლი / სპეციალობა</label>
              <input
                type="text"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                placeholder="Frontend Developer"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">ქალაქი</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="თბილისი, საქართველო"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">მოკლე აღწერა</label>
            <textarea
              rows={2}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="მოკლე ბიოგრაფია..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              გაუქმება
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={submitting}
              icon="fa-solid fa-paper-plane"
            >
              {submitting
                ? 'იგზავნება...'
                : editingEmployee
                  ? 'შენახვა (PUT)'
                  : 'დამატება (POST)'}
            </Button>
          </div>
        </form>
      </Modal>

      {toast.show && (
        <div className="fixed bottom-6 right-6 z-50 animate-fade-in">
          <div className="bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 border border-slate-800 text-xs sm:text-sm max-w-md">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                toast.isSuccess ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
              }`}
            >
              <i className={`fa-solid ${toast.isSuccess ? 'fa-check' : 'fa-circle-exclamation'}`}></i>
            </div>
            <div>
              <h4 className="font-bold text-white text-xs sm:text-sm">{toast.title}</h4>
              <p className="text-slate-300 text-xs mt-0.5">{toast.body}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
