import numpy as np
matrices: dict[str, np.ndarray] = {}

class Matrixcalc:
    
    def __init__(self) -> None:
        pass

    def matrixinput(self):
        print("Enter each row with spaces between numbers. Press Enter on an empty line to finish:")
        rows = []
        while True:
            line = input().strip()
            if not line:
                break
            try:
                row = [float(x) for x in line.split()]
            except ValueError:
                print("Invalid input: enter numbers only.")
                return None
            rows.append(row)

        if not rows:
            print("Invalid matrix: no rows entered.")
            return None

        expected_cols = len(rows[0])
        if expected_cols == 0 or any(len(r) != expected_cols for r in rows):
            print("Invalid matrix: every row must have the same non-zero number of values.")
            return None

        return np.array(rows, dtype=float)


    def add_matrix(self, store: dict[str, np.ndarray], matrix_id: str) -> None:
        matrix = self.matrixinput()
        if matrix is not None:
            store[matrix_id.strip()] = matrix
        
    
    def show_matrix(self):
        for key,value in matrices.items():
            print(f"Matix ID ={key}")
            print(value)
        

    def addition(self):
        
        matrix_id1 = input("Enter matrix ID: ").strip()
        matrix_id2 = input("Enter matrix ID: ").strip()
        if matrix_id1 in matrices and matrix_id2 in matrices:
            selected_matrix1 = matrices[matrix_id1]
            selected_matrix2 = matrices[matrix_id2]
            if selected_matrix1.shape == selected_matrix2.shape:
                addition = selected_matrix1 + selected_matrix2
                print(addition)
            else:
                print("Matrices must have the same shape.")
        else:
            print("No matrix found with ID.")

    def multipilication(self):
        matrix_id1 = input("Enter matrix ID: ").strip()
        matrix_id2 = input("Enter matrix ID: ").strip()
        if matrix_id1 in matrices and matrix_id2 in matrices:
            selected_matrix1 = matrices[matrix_id1]
            selected_matrix2 = matrices[matrix_id2]
            if selected_matrix1.shape[1] == selected_matrix2.shape[0]:
                multipilication = selected_matrix1@selected_matrix2
                print(multipilication)

    def determinant(self):
        matrix_id = input("Enter matrix ID: ").strip()
        selected_matrix = matrices[matrix_id]
        if selected_matrix.ndim != 2 or selected_matrix.shape[0] != selected_matrix.shape[1]:
            print("Determinant requires a 2D square matrix.")
        else:
            det = np.linalg.det(selected_matrix)
            print("Determinant:", det)

    def inverse(self):
        matrix_id = input("Enter matrix ID: ").strip()
        selected_matrix = matrices[matrix_id]
        if selected_matrix.ndim != 2 or selected_matrix.shape[0] != selected_matrix.shape[1]:
            print("Inverse requires a 2D square matrix.")
        else:
            det = np.linalg.inv(selected_matrix)
            print("Inverse: ", det)

user = Matrixcalc()

while True:
    print(f"\n____Matrix Calculator____")
    print("1. Define a matrix")
    print("2. Display the matrices")
    print("3. Matrix addition")
    print("4. Matrix multipilication")
    print("5. Determinant")
    print("6. Inverse")
    print("7. Exit")

    choice = int(input("Enter your choice: "))

    if choice == 1:
        M = input("Enter your ID ")
        user.add_matrix(matrices,M)

    if choice == 2:
        user.show_matrix()

    if choice == 3:
        user.addition()

    if choice== 4:
        user.multipilication()

    if choice == 5:
        user.determinant()

    if choice == 6:
        user.inverse()

    if choice == 7:
        break
        

    