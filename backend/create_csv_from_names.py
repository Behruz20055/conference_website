"""
Helper script to create a CSV file from a simple list of names
Useful when you have names in a text file or want to quickly create a CSV
"""

import csv
import sys

def create_csv_from_text_file(input_file, output_file='certificates_output.csv'):
    """
    Create CSV from a text file with one name per line
    
    Args:
        input_file: Path to text file with names (one per line)
        output_file: Path to output CSV file
    """
    print(f"\n📄 Reading names from: {input_file}")
    
    try:
        with open(input_file, 'r', encoding='utf-8') as f:
            names = [line.strip() for line in f if line.strip()]
        
        print(f"✓ Found {len(names)} names")
        
        # Create CSV
        with open(output_file, 'w', newline='', encoding='utf-8') as csvfile:
            writer = csv.DictWriter(csvfile, fieldnames=['participant_name', 'participant_email', 'conference_id'])
            writer.writeheader()
            
            for name in names:
                writer.writerow({
                    'participant_name': name,
                    'participant_email': '',
                    'conference_id': ''
                })
        
        print(f"✓ Created CSV file: {output_file}")
        print(f"\nYou can now run:")
        print(f"  python bulk_add_certificates.py {output_file}")
        
    except FileNotFoundError:
        print(f"✗ File not found: {input_file}")
    except Exception as e:
        print(f"✗ Error: {str(e)}")


def create_csv_from_list(names, output_file='certificates_output.csv', emails=None, conference_id=''):
    """
    Create CSV from a Python list of names
    
    Args:
        names: List of participant names
        output_file: Path to output CSV file
        emails: Optional list of emails (same length as names)
        conference_id: Optional conference UUID to apply to all
    """
    print(f"\n📋 Creating CSV with {len(names)} names")
    
    try:
        with open(output_file, 'w', newline='', encoding='utf-8') as csvfile:
            writer = csv.DictWriter(csvfile, fieldnames=['participant_name', 'participant_email', 'conference_id'])
            writer.writeheader()
            
            for i, name in enumerate(names):
                email = emails[i] if emails and i < len(emails) else ''
                writer.writerow({
                    'participant_name': name,
                    'participant_email': email,
                    'conference_id': conference_id
                })
        
        print(f"✓ Created CSV file: {output_file}")
        print(f"\nYou can now run:")
        print(f"  python bulk_add_certificates.py {output_file}")
        
    except Exception as e:
        print(f"✗ Error: {str(e)}")


def interactive_mode():
    """Interactive mode to create CSV"""
    print("\n" + "=" * 60)
    print("📝 CSV CREATOR FOR BULK CERTIFICATES")
    print("=" * 60)
    print("\nOptions:")
    print("1. Create CSV from text file (one name per line)")
    print("2. Create CSV from manual input")
    print("3. Exit")
    
    choice = input("\nEnter your choice (1-3): ").strip()
    
    if choice == '1':
        input_file = input("Enter path to text file with names: ").strip()
        output_file = input("Enter output CSV filename (default: certificates_output.csv): ").strip()
        if not output_file:
            output_file = 'certificates_output.csv'
        create_csv_from_text_file(input_file, output_file)
        
    elif choice == '2':
        print("\nEnter participant names (one per line, empty line to finish):")
        names = []
        while True:
            name = input(f"Name {len(names) + 1}: ").strip()
            if not name:
                break
            names.append(name)
        
        if names:
            output_file = input("\nEnter output CSV filename (default: certificates_output.csv): ").strip()
            if not output_file:
                output_file = 'certificates_output.csv'
            
            add_conference = input("Add conference ID to all? (y/n): ").strip().lower()
            conference_id = ''
            if add_conference == 'y':
                conference_id = input("Enter conference UUID: ").strip()
            
            create_csv_from_list(names, output_file, conference_id=conference_id)
        else:
            print("No names entered.")
    else:
        print("Exiting...")


def main():
    """Main function"""
    if len(sys.argv) > 1:
        # Command line mode
        input_file = sys.argv[1]
        output_file = sys.argv[2] if len(sys.argv) > 2 else 'certificates_output.csv'
        create_csv_from_text_file(input_file, output_file)
    else:
        # Interactive mode
        interactive_mode()


if __name__ == '__main__':
    main()


# Example usage in code:
"""
# Example 1: From a list
names = [
    "John Doe",
    "Jane Smith",
    "Alice Johnson",
    # ... 400 more names
]
create_csv_from_list(names, 'my_certificates.csv')

# Example 2: With emails
names = ["John Doe", "Jane Smith"]
emails = ["john@example.com", "jane@example.com"]
create_csv_from_list(names, 'my_certificates.csv', emails=emails)

# Example 3: With conference ID
names = ["John Doe", "Jane Smith"]
create_csv_from_list(names, 'my_certificates.csv', conference_id='uuid-here')
"""
