# Matrix Workspace (v2.0)

A web-based matrix calculator built on custom matrix calculation logic, paired with a clean browser workspace for saving named matrices and running linear algebra operations.

## Overview

**Matrix Workspace v2.0** is an updated release in this repository, building on an earlier matrix calculator version. The core matrix computation logic was written from scratch, while the interactive web interface was built and refined using AI coding agents in **Visual Studio Code**.

## Features

- **Named Matrix Management:** Save multiple named matrices (up to `12 × 12`), load sample values quickly, or clear saved matrices as needed.
- **Flexible Input Format:** Enter one row per line using spaces or commas to separate values.
- **5 Core Operations:**
  - **Add (`+`):** Add two matrices with matching dimensions.
  - **Multiply (`×`):** Compute matrix products where inner dimensions align.
  - **Determinant (`det`):** Calculate determinants for square matrices.
  - **Inverse (`A⁻¹`):** Compute matrix inverses where applicable.
  - **Transpose (`Aᵀ`):** Transpose a matrix across its main diagonal.
- **Clear Results Area:** Dedicated workspace panel to inspect calculated outputs immediately.

## How to Use

1. **Define a Matrix:** Enter a matrix name (for example, `Matrix A`), input row values separated by spaces or commas (one row per line, up to `12 × 12`), and click **Save matrix**.
2. **Select an Operation:** Choose **Add**, **Multiply**, **Determinant**, **Inverse**, or **Transpose**.
3. **Pick Matrices & Calculate:** Select the target matrix or matrices (such as `First matrix A` and `Second matrix B` for binary operations) and click **Calculate**.

## Version History

- **v2.0 (Current):** Redesigned **Matrix workspace** web interface built in VS Code with AI coding agents, integrated with the updated calculation logic.
- **v1.0 (Previous):** Earlier implementation in this repository.

## Development Workflow

- **Calculation Logic:** Authored directly to handle matrix definitions and linear algebra operations.
- **UI & Frontend:** Developed iteratively in **VS Code** with AI coding assistance and version-controlled on GitHub.
- **Numerical Computing:** Built as a first practical project using **NumPy** to handle array-based matrix operations.
