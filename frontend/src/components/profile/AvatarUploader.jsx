import React, { useState, useRef } from 'react';
import API from '../../api/axiosInstance';

export default function AvatarUploader({ userId, onUpload }) {
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview]   = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError]       = useState('');
  const inputRef = useRef();

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Image must be under 3MB.');
      return;
    }
    setError('');
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await API.post(`/users/avatar/${userId}`, form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onUpload(res.data.avatarUrl);
    } catch (e) {
      setError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-[16px] p-6 shadow-[0_1px_3px_rgba(0,0,0,0.07)] mb-6">
      <h5 className="text-[15px] font-bold m-0 mb-1">Profile Photo</h5>
      <p className="text-[#64748b] text-[13px] m-0 mb-4">
        Upload a new avatar. JPG, PNG or WebP, max 3MB.
      </p>

      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => {
          e.preventDefault(); setDragging(false);
          const file = e.dataTransfer.files[0];
          handleFile(file);
        }}
        onClick={() => inputRef.current.click()}
        className={`border-2 border-dashed rounded-[12px] py-8 px-5 text-center cursor-pointer transition-all duration-200 relative ${
          dragging ? 'border-[#6366f1] bg-[#eef2ff]' : 'border-[#e2e8f0] bg-[#f8fafc]'
        }`}
      >
        {preview ? (
          <img
            src={preview}
            alt="Preview"
            className="w-20 h-20 rounded-full object-cover mb-3"
          />
        ) : (
          <div className="text-[36px] mb-3">🖼️</div>
        )}
        <p className="m-0 text-[13px] text-[#64748b]">
          {uploading ? 'Uploading...' : 'Drag & drop or click to select image'}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={e => handleFile(e.target.files[0])}
        />
      </div>

      {error && (
        <p className="text-[#ef4444] text-[12px] mt-2">{error}</p>
      )}
    </div>
  );
}