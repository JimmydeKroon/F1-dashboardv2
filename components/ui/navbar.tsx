"use client";

import { Bell, PanelRightOpen } from "lucide-react";
import {
  Navbar,
  //   NavbarBrand,
  NavbarContent,
  NavbarItem,
  Link,
  Button,
} from "@heroui/react";

import DrawerElement from "./drawerelement";

export default function TopNavbar() {
  return (
    <Navbar className="justify-end pr-24">
      <NavbarContent justify="end">
        <NavbarItem>
          <Link href="#">Login</Link>
        </NavbarItem>
        <NavbarItem>
          <Button
            as={Link}
            className="text-brand-main"
            color="default"
            href="#"
            variant="flat"
          >
            Sign Up
          </Button>
        </NavbarItem>
        <NavbarItem>
          <Bell className="cursor-pointer hover:opacity-80" />
        </NavbarItem>
        <NavbarItem>
          <DrawerElement />
        </NavbarItem>
      </NavbarContent>
    </Navbar>
  );
}
