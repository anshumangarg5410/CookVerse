import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

/**
 * PublicLayout
 * Keeps the floating CookVerse Navbar persistently mounted across public and feature pages.
 * Prevents navbar reload, re-mount, and repeated entrance animations when navigating menu items.
 */
export default function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}
