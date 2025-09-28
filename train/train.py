import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
import pickle
import os

# --- 1. Load Data ---
# Load the dataset from a CSV file.
try:
    # Use absolute path to ensure we're loading from the correct location
    train_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data', 'train.csv')
    df = pd.read_csv(train_path)
    print(f"Dataset loaded successfully from: {train_path}")
    print(f"Dataset shape: {df.shape}")
    print(f"Column names: {list(df.columns)}")
except FileNotFoundError:
    print(f"Error: 'train.csv' not found at {train_path}. Make sure the dataset is in the correct directory.")
    exit()

# --- 2. Data Validation ---
# The dataset is already preprocessed with all features ready for training.
# No additional feature engineering needed as the data matches the expected format.
print("Dataset is already preprocessed with all required features.")

# --- 3. Prepare Data for Training ---
# Define the features (X) and the target (y).
# Use ALL columns except the target as features to automatically consider all attributes.
target = 'fake'  # This is the column we want to predict (0 = genuine, 1 = fake)

# Ensure target exists
if target not in df.columns:
    print(f"Error: Target column '{target}' not found in dataset")
    exit()

# Dynamically infer feature columns: all non-target columns, preserving CSV order
features = [c for c in df.columns if c != target]

X = df[features]
y = df[target]

print(f"Features selected (all non-target columns): {features}")
print(f"Target variable: {target}")
print(f"Feature matrix shape: {X.shape}")
print(f"Target distribution:\n{y.value_counts()}")

# Split the data into training and testing sets.
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

print(f"Data split into training ({len(X_train)} rows) and testing ({len(X_test)} rows) sets.")

# --- 4. Train the Model ---
# Initialize and train the Logistic Regression model.
model = LogisticRegression(max_iter=1000) # Increased max_iter for convergence.
model.fit(X_train, y_train)

print("Model training complete.")

# --- 5. Evaluate the Model ---
# Make predictions on the test set to see how well the model performs.
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print("\n--- Model Evaluation ---")
print(f"Accuracy: {accuracy:.4f}")
print("Classification Report:")
print(classification_report(y_test, y_pred))
print("------------------------\n")


# --- 6. Save the Model ---
# Save the trained model to a .pkl file for use in your Django app.
model_filename = 'logistic_regression_spam_model.pkl'

# Save to the data directory (one level up from train directory)
data_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data')
if not os.path.exists(data_dir):
    os.makedirs(data_dir)

model_path = os.path.join(data_dir, model_filename)
with open(model_path, 'wb') as file:
    pickle.dump(model, file)

print(f"Model successfully saved as '{model_filename}' at: {model_path}")

# --- 7. Optional: Test with test.csv ---
# Load and evaluate on the separate test set if available
test_path = os.path.join(data_dir, 'test.csv')
if os.path.exists(test_path):
    print("\n--- Testing on separate test set ---")
    test_df = pd.read_csv(test_path)
    X_test_final = test_df[features]
    y_test_final = test_df[target]
    
    y_pred_final = model.predict(X_test_final)
    final_accuracy = accuracy_score(y_test_final, y_pred_final)
    
    print(f"Final test accuracy: {final_accuracy:.4f}")
    print("Final test classification report:")
    print(classification_report(y_test_final, y_pred_final))
else:
    print(f"No separate test file found at {test_path}")

print("\nTraining complete! The model is ready for use in your Django app.")