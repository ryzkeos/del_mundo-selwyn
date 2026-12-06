# Creamline Deck

Dairy Product Presentation System

## About

Creamline Deck is a presentation builder for dairy products such as cheese, milk and yogurt. Only the admin manages the information in the system. Each presentation is stored as a singly linked list: every slide is a node with its own data and a single next pointer, and the presentation only remembers its head.

Nothing in the app hides that structure. The editor shows slides as a chain of nodes with their addresses and next pointers, the Pointer Log lists which pointers changed after every action, the Memory tab shows nodes by address next to the walk from the head, and the Guide compares a linked list with an array.

- Editor: add, edit, save, delete, move and reverse slides
- Memory: head pointer, nodes by address, walk from the head, integrity check
- Present: full screen show that follows next pointers, with back, restart and keyboard control
- Guide: linked list definition and complexity against an array

## Usage

1. Log in with the admin account.
2. Pick a presentation in the sidebar or press New Presentation.
3. Select a slide in the chain, then use Add, Edit, Save or Delete.
4. Use Move Earlier, Move Later and Reverse List, and watch the Pointer Log.
5. Open Memory to see the pointers, or Present to run the show.

Setup, seed commands and ports are in [INSTALLATION.md](../docs/linked-list/INSTALLATION.md).

## Credits

Author: ryzkeos
Published: December 3, 2026
Built with React, TypeScript, Vite, Node.js and SQLite. Product names and prices in the sample data are made up. Backend and linked list design reused from the Frostline Deck project.

## Version History

- v0.1: first release with auth, editor, memory view, presenter and guide
- v0.1.1: redesigned the editor tab with a pointer diagram, a node inspector and its own styles
- v0.1.2: removed the head and NULL boxes from the editor chain
