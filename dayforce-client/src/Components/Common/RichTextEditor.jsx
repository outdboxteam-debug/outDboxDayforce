import React from 'react';
import { Editor } from 'primereact/editor';

const BASE64_IMAGE_TAG_REGEX = /<img[^>]+src=["']data:image\/[^"']+["'][^>]*>/gi;

const linkOnlyHeader = (
  <span className="ql-formats">
    <select className="ql-header" defaultValue="">
      <option value="1">Heading</option>
      <option value="2">Subheading</option>
      <option value="">Normal</option>
    </select>
    <button className="ql-bold" aria-label="Bold" />
    <button className="ql-italic" aria-label="Italic" />
    <button className="ql-underline" aria-label="Underline" />
    <button className="ql-strike" aria-label="Strike" />
    <button className="ql-list" value="ordered" aria-label="Ordered List" />
    <button className="ql-list" value="bullet" aria-label="Bullet List" />
    <button className="ql-link" aria-label="Insert Link" />
    <button className="ql-code-block" aria-label="Code Block" />
    <button className="ql-clean" aria-label="Clear Formatting" />
  </span>
);

/**
 * Shared PrimeReact/Quill editor configured for link-only media (no image upload or base64 paste).
 */
const RichTextEditor = ({ onTextChange, headerTemplate, ...props }) => {
  const handleTextChange = (e) => {
    if (!onTextChange) return;
    const rawHtml = e?.htmlValue || '';
    const sanitizedHtml = rawHtml.replace(BASE64_IMAGE_TAG_REGEX, '');
    if (sanitizedHtml !== rawHtml) {
      onTextChange({ ...e, htmlValue: sanitizedHtml });
      return;
    }
    onTextChange(e);
  };

  return (
    <Editor
      {...props}
      headerTemplate={headerTemplate || linkOnlyHeader}
      onTextChange={handleTextChange}
    />
  );
};

export default RichTextEditor;
